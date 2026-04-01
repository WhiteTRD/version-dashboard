import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';

const require = createRequire(import.meta.url);
const postcssConfig = require('../postcss.config.js');

test('tailwind v4 postcss pipeline is wired for the shadcn foundation', async () => {
  expect(postcssConfig.plugins).toHaveProperty('@tailwindcss/postcss');

  const cssPath = require.resolve('../src/app/globals.css');
  const css = readFileSync(cssPath, 'utf8');
  const plugins = Object.entries(postcssConfig.plugins).map(([name, options]) => {
    const plugin = require(name);
    return typeof plugin === 'function' ? plugin(options) : plugin;
  });
  const result = await postcss(plugins).process(css, {
    from: cssPath,
  });

  expect(result.css).not.toContain('@theme');
  expect(result.css).not.toContain('@utility');
});

test('generated shadcn primitives render with the expected slots', () => {
  render(
    <div>
      <Button>Save trade</Button>
      <Form aria-label="Trade form" />
    </div>
  );

  expect(screen.getByRole('button', { name: 'Save trade' })).toHaveAttribute(
    'data-slot',
    'button'
  );
  expect(screen.getByRole('form', { name: 'Trade form' })).toHaveAttribute(
    'data-slot',
    'form'
  );
});
