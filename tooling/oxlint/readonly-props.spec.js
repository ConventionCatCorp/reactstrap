import { RuleTester } from 'oxlint/plugins-dev';
import plugin from './readonly-props.js';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } },
});

const invalid = (name, code, output, errors = 1) => ({
  name,
  code,
  output,
  errors,
});

tester.run('prefer-readonly-props', plugin.rules['prefer-readonly-props'], {
  valid: [
    'interface AProps { readonly a: string }',
    { name: 'unrelated type', code: 'interface State { open: boolean }' },
    {
      name: 'nested object types',
      code: 'interface AProps { readonly item: { text: string } }',
    },
    {
      name: 'non-component function',
      code: 'function helper(options: { a: string }) {}',
    },
    {
      name: 'ignored type',
      code: 'interface DefaultProps { a: string }',
      options: [{ ignore: ['DefaultProps'] }],
    },
  ],
  invalid: [
    invalid(
      'interface',
      'interface AProps { a: string; b?: number }',
      'interface AProps { readonly a: string; readonly b?: number }',
      2,
    ),
    invalid(
      'intersection alias',
      'type AProps<T> = Own & { tag?: T };',
      'type AProps<T> = Own & { readonly tag?: T };',
    ),
    invalid(
      'union alias',
      "type AProps = ({ a: 1 } & B) | { 'b-c': 2 };",
      "type AProps = ({ readonly a: 1 } & B) | { readonly 'b-c': 2 };",
      2,
    ),
    invalid(
      'shared extras',
      'type PolymorphicExtras<T> = { tag?: T } & Omit<X, "tag">;',
      'type PolymorphicExtras<T> = { readonly tag?: T } & Omit<X, "tag">;',
    ),
    invalid(
      'inline props',
      'function Link(props: { to: string }) {}',
      'function Link(props: { readonly to: string }) {}',
    ),
    invalid(
      'arrow component with a differently named type declared later',
      'const Item = ({ id }: Entry) => null; interface Entry { id: string }',
      'const Item = ({ id }: Entry) => null; interface Entry { readonly id: string }',
    ),
    invalid(
      'class component',
      'interface Entry { id: string } class Item extends React.Component<Entry> {}',
      'interface Entry { readonly id: string } class Item extends React.Component<Entry> {}',
    ),
  ],
});
