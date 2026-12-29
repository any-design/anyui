import ejs from 'ejs';
import inquirer from 'inquirer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(__dirname, './templates');
const packagesTarget = path.resolve(__dirname, '../packages/vue/src/packages');
const testgroundPath = path.resolve(__dirname, '../packages/testground/src/demos/vue');
const vueIndexPath = path.resolve(__dirname, '../packages/vue/src/index.ts');
const resolverPath = path.resolve(__dirname, '../packages/vue/src/packages/resolver/index.ts');
const frameworkGeneratorPath = path.resolve(__dirname, './generate-framework-packages.mjs');

const collectTemplates = () => {
  const templates = {};
  const templatesDir = fs.readdirSync(templateDir);
  templatesDir.forEach((template) => {
    const targetPath = path.resolve(templateDir, template);
    const templateName = template.split('.')[0];
    templates[templateName] = fs.readFileSync(targetPath, 'utf8');
  });
  return templates;
};

const templates = collectTemplates();

const prompt = () =>
  inquirer.prompt([
    {
      type: 'input',
      name: 'componentName',
      message: 'Please input the new component name: ',
    },
  ]);

const renderTemplates = (componentName) => {
  const rendered = {};
  Object.keys(templates).forEach((templateName) => {
    rendered[templateName] = ejs.render(templates[templateName], {
      componentName,
    });
  });
  return rendered;
};

const assertValidComponentName = (componentName) => {
  if (!/^A[A-Z][A-Za-z0-9]*$/.test(componentName)) {
    throw new Error('Component name must start with A and use PascalCase, for example AButton.');
  }
};

const insert = (content, marker, insertion, before = false) => {
  if (!content.includes(marker)) {
    throw new Error(`Cannot find scaffold insertion point: ${marker.trim()}`);
  }
  return content.replace(marker, before ? insertion + marker : marker + insertion);
};

const readSource = (filePath) => fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');

const updateVueIndex = ({ componentName, exportName, packageFolderName }) => {
  let content = readSource(vueIndexPath);
  content = insert(
    content,
    "import Layout, { Header, Content, Footer, Side } from './packages/layout';",
    `import ${exportName} from './packages/${packageFolderName}';\n`,
    true,
  );
  content = insert(content, 'const defaultComponentList = [\n', `  ${exportName},\n`);
  return insert(content, 'export {\n', `  ${exportName},\n  ${exportName} as ${componentName},\n`);
};

const updateFrameworkGenerator = ({ exportName }) => {
  let content = readSource(frameworkGeneratorPath);
  const manifestEntry = `  '${exportName}',\n`;
  content = insert(content, 'const components = [\n', manifestEntry);

  const reactComponent = `
export const ${exportName} = forwardRef<HTMLDivElement, AnyUIReactProps>(function ${exportName}(_props, _ref) {
  throw new Error('[AnyUI][React] ${exportName} has not been implemented yet. Port it from the Vue source before releasing.');
});

`;
  return insert(
    content,
    'export const buildInstaller = (componentList: React.ComponentType<any>[]) => componentList;\n',
    reactComponent,
    true,
  );
};

const createComponent = async () => {
  const { componentName } = await prompt();
  if (!componentName) {
    throw new Error('Component name is required.');
  }
  assertValidComponentName(componentName);
  const rendered = renderTemplates(componentName);
  const exportName = componentName.slice(1);
  let packageFolderName = exportName;
  packageFolderName = packageFolderName[0].toLowerCase() + packageFolderName.slice(1);
  const packageFolderPath = path.resolve(packagesTarget, `./${packageFolderName}`);
  const files = [
    [path.resolve(packageFolderPath, `${componentName}.vue`), rendered.component],
    [path.resolve(packageFolderPath, 'index.ts'), rendered.index],
    [path.resolve(testgroundPath, `${packageFolderName}.vue`), rendered.testground],
  ];
  const resolver = readSource(resolverPath);
  if (resolver.includes(`'${componentName}'`)) {
    throw new Error(`Component already exported: ${componentName}`);
  }
  for (const [filePath] of files) {
    if (fs.existsSync(filePath)) throw new Error(`Refusing to overwrite existing file: ${filePath}`);
  }
  const edits = [
    [vueIndexPath, updateVueIndex({ componentName, exportName, packageFolderName })],
    [resolverPath, insert(resolver, 'const componentNames = new Set([\n', `  '${componentName}',\n`)],
    [frameworkGeneratorPath, updateFrameworkGenerator({ exportName })],
  ];
  for (const [filePath, content] of files) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, { flag: 'wx' });
  }
  for (const [filePath, content] of edits) fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Created ${componentName}. Implement the matching React and Svelte components before release.`);
};

await createComponent();
