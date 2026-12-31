// Local oxlint plugin. Replaces `react/prefer-read-only-props` from eslint-plugin-react, which oxlint
// doesn't implement and which would pull ESLint and ~200 packages in for this one check.

/** `XProps`, `XOwnProps`, and the `PolymorphicExtras` helpers that contribute props. */
const PROPS_NAME = /(Props|Extras)$/;
const COMPONENT_NAME = /^[A-Z]/;

/** Members declared directly by a type; types it only references are checked where they're declared. */
function membersOf(type) {
  switch (type?.type) {
    case 'TSInterfaceDeclaration':
      return type.body.body;
    case 'TSTypeAliasDeclaration':
    case 'TSTypeAnnotation':
    case 'TSParenthesizedType':
      return membersOf(type.typeAnnotation);
    case 'TSTypeLiteral':
      return type.members;
    case 'TSIntersectionType':
    case 'TSUnionType':
      return type.types.flatMap(membersOf);
    default:
      return [];
  }
}

const preferReadonlyProps = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    messages: { readonly: "Prop '{{name}}' should be readonly." },
    schema: [
      {
        type: 'object',
        properties: { ignore: { type: 'array', items: { type: 'string' } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const ignore = new Set(context.options[0]?.ignore);
    const declarations = new Map();
    const propsTypes = new Set();
    const propsTypeNames = new Set();

    const declare = (node) => {
      const { name } = node.id;
      declarations.set(name, [...(declarations.get(name) ?? []), node]);
      if (PROPS_NAME.test(name)) propsTypeNames.add(name);
    };

    // Covers props types that don't follow the naming convention, or are written inline.
    const addPropsType = (type) => {
      if (!type) return;
      if (type.type === 'TSTypeReference') {
        if (type.typeName.type === 'Identifier')
          propsTypeNames.add(type.typeName.name);
      } else if (type.type === 'TSIntersectionType') {
        type.types.forEach(addPropsType);
      } else {
        propsTypes.add(type);
      }
    };

    const checkFunction = (node) => {
      const name =
        node.id?.name ??
        (node.parent.type === 'VariableDeclarator' && node.parent.id.name);
      if (!name || !COMPONENT_NAME.test(name)) return;
      const [param] = node.params;
      const target = param?.type === 'AssignmentPattern' ? param.left : param;
      addPropsType(target?.typeAnnotation?.typeAnnotation);
    };

    const checkClass = (node) => {
      const base = node.superClass;
      const name = base?.type === 'MemberExpression' ? base.property : base;
      if (!/^(Pure)?Component$/.test(name?.name ?? '')) return;
      addPropsType(node.superTypeArguments?.params[0]);
    };

    return {
      TSInterfaceDeclaration: declare,
      TSTypeAliasDeclaration: declare,
      FunctionDeclaration: checkFunction,
      FunctionExpression: checkFunction,
      ArrowFunctionExpression: checkFunction,
      ClassDeclaration: checkClass,
      ClassExpression: checkClass,
      'Program:exit'() {
        for (const name of propsTypeNames) {
          if (ignore.has(name)) continue;
          for (const node of declarations.get(name) ?? []) propsTypes.add(node);
        }
        const members = new Set([...propsTypes].flatMap(membersOf));
        for (const member of members) {
          if (member.type !== 'TSPropertySignature' || member.readonly)
            continue;
          context.report({
            node: member,
            messageId: 'readonly',
            data: { name: context.sourceCode.getText(member.key) },
            fix: (fixer) => fixer.insertTextBefore(member, 'readonly '),
          });
        }
      },
    };
  },
};

export default {
  meta: { name: 'local' },
  rules: { 'prefer-readonly-props': preferReadonlyProps },
};
