import type { NodePlopAPI } from 'plop';

const SLICE_LAYERS = ['entities', 'features', 'widgets', 'pages'] as const;
const KEBAB_CASE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

const validateName = (value: string): true | string =>
  KEBAB_CASE.test(value) || 'Use kebab-case, for example `create-note`';

/** Scaffolds FSD slices and shared UI components with their public API and a test. */
export default function plop(plop: NodePlopAPI): void {
  plop.setGenerator('slice', {
    description: 'Slice with a public API and a UI component (entities, features, widgets, pages)',
    prompts: [
      { type: 'list', name: 'layer', message: 'Layer', choices: [...SLICE_LAYERS] },
      { type: 'input', name: 'name', message: 'Slice name (kebab-case)', validate: validateName },
      {
        type: 'checkbox',
        name: 'segments',
        message: 'Extra segments',
        choices: [
          { name: 'model (types, state, query options)', value: 'model' },
          { name: 'api (adapters for remote data)', value: 'api' },
        ],
      },
    ],
    actions: (answers = {}) => {
      const base = 'src/{{layer}}/{{name}}';
      const segments = (answers['segments'] ?? []) as string[];
      // Page components are named `<name>-page` (`NotesPage` in `ui/notes-page.tsx`).
      const name = String(answers['name']);
      answers['component'] = answers['layer'] === 'pages' ? `${name}-page` : name;
      return [
        { type: 'add', path: `${base}/index.ts`, templateFile: 'plop/slice/index.ts.hbs' },
        {
          type: 'add',
          path: `${base}/ui/{{component}}.tsx`,
          templateFile: 'plop/slice/component.tsx.hbs',
        },
        {
          type: 'add',
          path: `${base}/ui/{{component}}.module.css`,
          templateFile: 'plop/slice/component.module.css.hbs',
        },
        {
          type: 'add',
          path: `${base}/ui/{{component}}.test.tsx`,
          templateFile: 'plop/slice/component.test.tsx.hbs',
        },
        ...segments.map((segment) => ({
          type: 'add' as const,
          path: `${base}/${segment}/.gitkeep`,
          template: '',
        })),
        'Next: implement the slice, export only what other layers need from index.ts, then run `pnpm check`.',
      ];
    },
  });

  plop.setGenerator('shared-ui', {
    description: 'Shared UI component exported from @/shared/ui',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'Component name (kebab-case)',
        validate: validateName,
      },
    ],
    actions: (answers = {}) => {
      answers['component'] = String(answers['name']);
      return [
        {
          type: 'add',
          path: 'src/shared/ui/{{name}}/index.ts',
          templateFile: 'plop/shared-ui/index.ts.hbs',
        },
        {
          type: 'add',
          path: 'src/shared/ui/{{name}}/{{name}}.tsx',
          templateFile: 'plop/slice/component.tsx.hbs',
        },
        {
          type: 'add',
          path: 'src/shared/ui/{{name}}/{{name}}.module.css',
          templateFile: 'plop/slice/component.module.css.hbs',
        },
        {
          type: 'add',
          path: 'src/shared/ui/{{name}}/{{name}}.test.tsx',
          templateFile: 'plop/slice/component.test.tsx.hbs',
        },
        {
          type: 'append',
          path: 'src/shared/ui/index.ts',
          separator: '',
          template: "export { {{pascalCase name}} } from './{{name}}';\n",
        },
        'Next: move the new export in src/shared/ui/index.ts into alphabetical order, then run `pnpm check`.',
      ];
    },
  });
}
