const fs = require('fs');
const path = require('path');
const aliases = require('./aliases');

const SVG_DIR = path.join(__dirname, '../SVG');
const OUTPUT_DIR = path.join(__dirname, '../src/icons');
const INDEX_FILE = path.join(__dirname, '../src/index.ts');

// Convert filename to PascalCase component name
function toPascalCase(filename) {
  // Remove .svg extension
  const name = filename.replace('.svg', '');
  
  // Split by spaces, hyphens, underscores
  const parts = name.split(/[\s_-]+/);
  
  // Capitalize first letter of each part and join
  let componentName = parts
    .map(part => {
      // Handle edge cases like 'XR', 'WiFI', 'vpn'
      if (part.toUpperCase() === part && part.length > 1) {
        // Already all caps, just use as-is
        return part.charAt(0) + part.slice(1).toLowerCase();
      }
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join('');
  
  // If component name starts with a number, prefix with 'Icon'
  if (/^\d/.test(componentName)) {
    componentName = 'Icon' + componentName;
  }
  
  return componentName;
}

// Convert SVG attributes to JSX attributes
function svgToJsx(svgContent) {
  return svgContent
    // Convert hyphenated attributes to camelCase
    .replace(/fill-rule/g, 'fillRule')
    .replace(/fill-opacity/g, 'fillOpacity')
    .replace(/clip-rule/g, 'clipRule')
    .replace(/clip-path/g, 'clipPath')
    .replace(/stroke-width/g, 'strokeWidth')
    .replace(/stroke-linecap/g, 'strokeLinecap')
    .replace(/stroke-linejoin/g, 'strokeLinejoin')
    .replace(/stroke-miterlimit/g, 'strokeMiterlimit')
    .replace(/stroke-dasharray/g, 'strokeDasharray')
    .replace(/stroke-dashoffset/g, 'strokeDashoffset')
    .replace(/stroke-opacity/g, 'strokeOpacity')
    .replace(/stop-color/g, 'stopColor')
    .replace(/stopColor="currentColor"/g, 'stopColor={color}')
    .replace(/stop-opacity/g, 'stopOpacity')
    .replace(/flood-color/g, 'floodColor')
    .replace(/flood-opacity/g, 'floodOpacity')
    .replace(/color-interpolation-filters/g, 'colorInterpolationFilters')
    .replace(/color-interpolation/g, 'colorInterpolation')
    .replace(/font-family/g, 'fontFamily')
    .replace(/font-size/g, 'fontSize')
    .replace(/font-weight/g, 'fontWeight')
    .replace(/letter-spacing/g, 'letterSpacing')
    .replace(/text-anchor/g, 'textAnchor')
    .replace(/text-decoration/g, 'textDecoration')
    .replace(/dominant-baseline/g, 'dominantBaseline')
    .replace(/alignment-baseline/g, 'alignmentBaseline')
    .replace(/baseline-shift/g, 'baselineShift')
    .replace(/shape-rendering/g, 'shapeRendering')
    .replace(/image-rendering/g, 'imageRendering')
    .replace(/pointer-events/g, 'pointerEvents')
    .replace(/paint-order/g, 'paintOrder')
    .replace(/vector-effect/g, 'vectorEffect')
    // Convert xlink:href to xlinkHref (deprecated but still in some SVGs)
    .replace(/xlink:href/g, 'xlinkHref')
    .replace(/xml:space/g, 'xmlSpace')
    // Convert style attribute to React style object
    .replace(/style="mask-type:alpha"/g, 'style={{maskType:"alpha"}}')
    .replace(/style="mask-type:luminance"/g, 'style={{maskType:"luminance"}}')
    // Mask luminance must stay independent of the foreground colour.
    .replace(/<mask\b[\s\S]*?<\/mask>|(fill|stroke)="(?:currentColor|white|black|#fff(?:fff)?|#000(?:000)?)"/gi,
      (match, paint) => paint ? `${paint}={color}` : match);
}

// Extract the SVG content (everything inside <svg>...</svg>)
function extractSvgBody(svgContent) {
  const match = svgContent.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  if (!match) {
    throw new Error('Invalid SVG content');
  }
  return match[1].trim();
}

// Extract viewBox from the SVG tag, falling back to width/height
function extractViewBox(svgContent) {
  const vbMatch = svgContent.match(/viewBox="([^"]*)"/);
  if (vbMatch) return vbMatch[1];

  const wMatch = svgContent.match(/width="([^"]*)"/);
  const hMatch = svgContent.match(/height="([^"]*)"/);
  if (wMatch && hMatch) return `0 0 ${wMatch[1]} ${hMatch[1]}`;

  return '0 0 24 24';
}

// Generate React component from SVG
function generateComponent(svgContent, componentName) {
  const svgBody = extractSvgBody(svgContent);
  let jsxBody = svgToJsx(svgBody);
  // Each rendered copy needs its own paint servers when icons use different colors.
  const hasGradients = /<(?:radial|linear)Gradient\b/.test(svgBody);
  if (hasGradients) {
    jsxBody = jsxBody
      .replace(/\bid="([\w-]+)"/g, 'id={id + "-$1"}')
      .replace(/"url\(#([\w-]+)\)"/g, '{"url(#" + id + "-$1)"}');
  }
  const viewBox = extractViewBox(svgContent);
  const root = svgContent.match(/<svg\b[^>]*>/)[0];
  const fill = svgToJsx(root.match(/\bfill="[^"]*"/)?.[0] ?? 'fill="none"');
  
  return `import React from 'react';
import type { IconProps } from '../types';

export const ${componentName}: React.FC<IconProps> = /* @__PURE__ */ globalThis.Object.assign(({
  size = 24,
  color = 'white',
  className,
  ...props
}: IconProps) => ${hasGradients ? '{\n  const id = React.useId();\n  return (' : '('}
  <svg
    width={size}
    height={size}
    viewBox="${viewBox}"
    ${fill}
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    ${jsxBody}
  </svg>
)${hasGradients ? ';\n}' : ''}, { displayName: '${componentName}' });
`;
}

// Main function
function generateComponents() {
  console.log('🚀 Starting icon generation...');
  
  // Derive the public API solely from vector sources, never from an old build.
  const components = new Map();
  for (const file of fs.readdirSync(SVG_DIR).filter(f => f.endsWith('.svg')).sort()) {
    const svg = fs.readFileSync(path.join(SVG_DIR, file), 'utf8');
    if (/<image\b/i.test(svg)) {
      console.warn(`Skipping embedded image: ${file}`);
      continue;
    }
    const name = toPascalCase(file);
    if (!/^[A-Za-z][A-Za-z0-9]*$/.test(name) || components.has(name)) {
      throw new Error(`Invalid or duplicate icon name ${name} from ${file}`);
    }
    components.set(name, generateComponent(svg, name));
  }

  // Catch missing sources before replacing a working index or any components.
  if (fs.existsSync(INDEX_FILE)) {
    const previous = fs.readFileSync(INDEX_FILE, 'utf8');
    const targets = [...previous.matchAll(/from ['"]\.\/icons\/(\w+)['"]/g)].map(m => m[1]);
    const missing = [...new Set(targets.filter(name => !components.has(name)))];
    if (missing.length) throw new Error(`Missing SVG sources for ${missing.join(', ')}`);
  }

  const allComponentFiles = [...components.keys()].sort();
  const exports = allComponentFiles
    .map(name => `export { ${name} } from './icons/${name}';`)
    .join('\n');
  
  // Re-export the original component so identity, props and tree shaking are preserved.
  const canonical = new Set(allComponentFiles);
  const used = new Set(canonical);
  const aliasExports = [];
  for (const [name, alternatives] of Object.entries(aliases)) {
    if (!canonical.has(name)) throw new Error(`Unknown alias target: ${name}`);
    for (const suffix of ['', 'Outline', 'Filled']) {
      const target = name + suffix;
      if (!canonical.has(target)) continue;
      for (const alternative of alternatives) {
        const alias = alternative + suffix;
        if (used.has(alias)) throw new Error(`Duplicate icon name: ${alias}`);
        used.add(alias);
        aliasExports.push(`export { ${target} as ${alias} } from './icons/${target}';`);
      }
    }
  }

  const indexContent = `// Auto-generated file. Do not edit manually.
export type { IconProps } from './types';

${exports}

// Alternative names for the same components
${aliasExports.join('\n')}
`;
  
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const [name, code] of components) {
    fs.writeFileSync(path.join(OUTPUT_DIR, `${name}.tsx`), code);
  }
  fs.writeFileSync(INDEX_FILE, indexContent);
  console.log(`Generated ${components.size} icons and ${aliasExports.length} aliases`);
}

// Run the generator
try {
  generateComponents();
} catch (error) {
  console.error('❌ Fatal error:', error);
  process.exit(1);
}
