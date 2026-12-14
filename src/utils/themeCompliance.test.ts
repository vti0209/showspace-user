import fs from 'fs';
import path from 'path';

const ROOT_DIR = path.resolve(__dirname, '../..');
const TARGET_DIRS = [path.join(ROOT_DIR, 'app'), path.join(ROOT_DIR, 'src')];
const THEME_DIR = path.join(ROOT_DIR, 'src', 'theme');

function collectSourceFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      !entry.name.endsWith('.test.ts')
    ) {
      files.push(full);
    }
  }
  return files;
}

describe('Atelier Automotive theme compliance', () => {
  const files = TARGET_DIRS.flatMap(collectSourceFiles).filter(
    (file) => !file.startsWith(THEME_DIR)
  );

  it('finds zero hardcoded hex colors outside src/theme/', () => {
    const hexRegex = /#(?:[0-9a-fA-F]{3,8})\b/g;
    const violations: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const matches = content.match(hexRegex);
      if (matches) {
        violations.push(`${path.relative(ROOT_DIR, file)}: ${matches.join(', ')}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it('finds zero magic fontSize literals outside src/theme/', () => {
    const fontSizeRegex = /\bfontSize\s*[:=]\s*["']?\d+/g;
    const violations: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const matches = content.match(fontSizeRegex);
      if (matches) {
        violations.push(`${path.relative(ROOT_DIR, file)}: ${matches.join(', ')}`);
      }
    }

    expect(violations).toEqual([]);
  });
});
