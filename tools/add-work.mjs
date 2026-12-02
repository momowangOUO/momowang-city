import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { lstatSync, mkdirSync, readdirSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const usage = `用法：node redesign/site/tools/add-work.mjs <id> [--dry-run]
把图片放进 redesign/works-source/<id>/。优先使用 cover 图片作封面，其余图片进入图集。
需要 Node.js、PATH 中的 ffmpeg（含 libwebp）和 ffprobe。已验证 Node.js 24.18.0 与 FFmpeg 9.1。
脚本生成 WebP 并输出一条作品记录。--dry-run 在内存中转换并检查结果，不写文件。`;

const site = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const formats = new Map([
  ['.png', 'png_pipe'],
  ['.jpeg', 'jpeg_pipe'],
  ['.jpg', 'jpeg_pipe'],
  ['.webp', 'webp_pipe'],
]);

function run(program, args, input) {
  const result = spawnSync(program, args, { input, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  if (result.error?.code === 'ENOENT') {
    throw new Error(`找不到 ${program}。请把 FFmpeg 的 bin 目录加入 PATH。`);
  }
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString('utf8').trim() || `${program} 运行失败。`);
  return result.stdout;
}

function checkDirectory(directory, optional = false) {
  const entry = lstatSync(directory, { throwIfNoEntry: false });
  if (optional && !entry) return;
  if (!entry?.isDirectory()) throw new Error(`请使用实际目录：${directory}`);
}

function variantsFor(source, stem, widths) {
  const inputFormat = formats.get(extname(source).toLowerCase());
  const variants = [];
  for (const targetWidth of widths) {
    const bytes = run('ffmpeg', [
      '-nostdin', '-v', 'error', '-xerror', '-protocol_whitelist', 'file',
      '-f', inputFormat, '-i', source, '-map', '0:v:0', '-frames:v', '1',
      '-vf', `scale=w='min(iw,${targetWidth})':h='max(1,round(ih*ow/iw))':flags=lanczos,setsar=1`,
      '-c:v', 'libwebp', '-quality', '86', '-compression_level', '5', '-f', 'webp', 'pipe:1',
    ]);
    const metadata = run('ffprobe', [
      '-v', 'error', '-f', 'webp_pipe', '-show_entries', 'stream=width,height', '-of', 'json', 'pipe:0',
    ], bytes);
    const { width, height } = JSON.parse(metadata).streams[0] ?? {};
    if (!width || !height) throw new Error(`无法读取转换后的图像尺寸：${source}`);
    if (variants.at(-1)?.width === width) break;

    variants.push({ width, height, bytes, filename: `${stem}-${width}.webp` });
    if (width < targetWidth) break;
  }
  return variants;
}

function imageRecord(id, variants) {
  const url = ({ filename }) => `work-media/${id}/${encodeURIComponent(filename)}`;
  const largest = variants.at(-1);
  return {
    src: url(largest),
    alt: '',
    width: largest.width,
    height: largest.height,
    srcset: variants.map(variant => `${url(variant)} ${variant.width}w`).join(', '),
  };
}

function writeVariants(directory, variants) {
  for (const { filename } of variants) {
    const destination = join(directory, filename);
    const existing = lstatSync(destination, { throwIfNoEntry: false });
    if (existing && !existing.isFile()) throw new Error(`请使用普通文件路径：${destination}`);
  }
  mkdirSync(directory, { recursive: true });
  for (const { filename, bytes } of variants) {
    const temporary = join(directory, `.${randomUUID()}.tmp`);
    writeFileSync(temporary, bytes, { flag: 'wx' });
    try {
      renameSync(temporary, join(directory, filename));
    } catch (error) {
      unlinkSync(temporary);
      throw error;
    }
  }
}

function main(args) {
  if (args.length === 1 && args[0] === '--help') {
    console.log(usage);
    return;
  }
  const [id, option] = args;
  if (!id || args.length > 2 || (option !== undefined && option !== '--dry-run')) throw new Error(usage);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80 || /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(id)) {
    throw new Error('作品 ID 须使用小写英文字母、数字和连接号，并可作为普通文件夹名。');
  }

  const nested = basename(site) === 'site' && basename(join(site, '..')) === 'redesign';
  const sourceRoot = join(site, nested ? '..' : 'redesign', 'works-source');
  const source = join(sourceRoot, id);
  const mediaRoot = join(site, 'work-media');
  const output = join(mediaRoot, id);
  checkDirectory(sourceRoot);
  checkDirectory(source);
  checkDirectory(mediaRoot, true);
  checkDirectory(output, true);

  const files = readdirSync(source).filter(name => formats.has(extname(name).toLowerCase())).sort();
  if (!files.length) throw new Error(`没有找到 PNG、JPEG 或 WebP 图片：${source}`);
  const byName = new Map();
  for (const file of files) {
    if (!lstatSync(join(source, file)).isFile()) throw new Error(`请使用普通图像文件：${file}`);
    const key = basename(file, extname(file)).toLowerCase();
    if (byName.has(key)) throw new Error(`图片文件名重复，请区分扩展名前的名称：${file}`);
    byName.set(key, file);
  }

  const coverFile = byName.get('cover') ?? files[0];
  const coverVariants = variantsFor(join(source, coverFile), 'cover', [360, 640]);
  const cover = imageRecord(id, coverVariants);
  const gallery = files.filter(file => file !== coverFile).map(file => {
    const stem = basename(file, extname(file));
    return variantsFor(join(source, file), stem, [360, 640, 1200]);
  });
  if (option !== '--dry-run') writeVariants(output, [...coverVariants, ...gallery.flat()]);

  const media = gallery.map(variants => ({
    type: 'image',
    ...imageRecord(id, variants),
    thumb: imageRecord(id, variants.slice(0, 1)).src,
    caption: '',
  }));
  console.log(JSON.stringify({
    id,
    title: id,
    year: null,
    category: '',
    tags: [],
    cover,
    media,
    description: '',
    links: [],
    featured: false,
    orientation: cover.width < cover.height ? 'portrait' : 'landscape',
    trailer: null,
  }));
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
