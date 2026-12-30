const ruff =
  process.platform === 'win32' ? 'ai-service/.venv/Scripts/ruff.exe' : 'ai-service/.venv/bin/ruff';

export default {
  '.github/workflows/ci.yml': 'prettier --check',
  '{src,test}/**/*.ts': ['eslint', 'prettier --check'],
  'ai-service/{app,tests}/**/*.py': [`${ruff} check`, `${ruff} format --check`],
  './{package.json,tsconfig.eslint.json,eslint.config.mjs,lint-staged.config.mjs}':
    'prettier --check',
};
