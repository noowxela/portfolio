import js from '@eslint/js'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'out', '.next', 'node_modules', '.verify', 'scripts', 'public', '.cursor', 'eval'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  reactHooks.configs.flat.recommended,
  reactRefresh.configs.vite,
  {
    rules: {
      'react-refresh/only-export-components': 'off',
      // These flag existing widgets. Changing them would alter keyboard behavior.
      'jsx-a11y/no-noninteractive-tabindex': 'off',
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-static-element-interactions': 'off',
      'jsx-a11y/no-redundant-roles': 'off',
      'jsx-a11y/interactive-supports-focus': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      // Public files must go through asset() so they load under /portfolio/.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXAttribute[name.name=/^(src|href|poster)$/] > Literal[value=/^\\/(thumbs|portrait|models)\\//]',
          message: 'Public asset paths in src/href/poster must go through asset() from lib/asset.ts.',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(src|href|poster)$/] > JSXExpressionContainer > Literal[value=/^\\/(thumbs|portrait|models)\\//]',
          message: 'Public asset paths in src/href/poster must go through asset() from lib/asset.ts.',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(src|href|poster)$/] > TemplateLiteral[expressions.length=0][quasis.0.value.cooked=/^\\/(thumbs|portrait|models)\\//]',
          message: 'Public asset paths in src/href/poster must go through asset() from lib/asset.ts.',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(src|href|poster)$/] > JSXExpressionContainer > TemplateLiteral[expressions.length=0][quasis.0.value.cooked=/^\\/(thumbs|portrait|models)\\//]',
          message: 'Public asset paths in src/href/poster must go through asset() from lib/asset.ts.',
        },
      ],
    },
  },
)
