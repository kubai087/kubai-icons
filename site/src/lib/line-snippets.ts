// The code for a line icon in a shape the packages don't ship: the drawing travels with the code,
// as an icon module the packages' own components show and animate.
type Shaped = { name: string; component: string; markup: string; fx: unknown; still: string; color: string; /** Set when the badge has its own colour. */ tone?: string };

const CREATE = (pkg: string) => `import { createKubaiIcon } from "${pkg}";`;

export function shapedSnippets({ name, component: P, markup, fx, still, color, tone }: Shaped): Record<string, string> {
  const icon = `{\n  name: "${name}", viewBox: "0 0 24 24", style: "line", tap: false,${tone ? ` tone: "${tone}",` : ""}\n  line: ${JSON.stringify({ w: {}, fx: fx ?? null })},\n  markup: ${JSON.stringify(markup)},\n}`;
  const make = (pkg: string, exported = true) => `${CREATE(pkg)}\n\n${exported ? "export " : ""}const ${P} = createKubaiIcon("${P}", ${icon});`;
  const jsx = `<${P} size={32} color="${color}"${tone ? ' badgeColor="semantic"' : ""} />`;
  return {
    react: `"use client";\n${make("kubai-icons-react")}\n\n// ${jsx}`,
    vue: `<script setup>\n${make("kubai-icons-vue", false)}\n</script>\n\n<template>\n  <${P} :size="32" color="${color}"${tone ? ' badge-color="semantic"' : ""} />\n</template>`,
    svelte: `<script>\nimport { KubaiIcon } from "kubai-icons-svelte";\n\nconst icon = ${icon};\n</script>\n\n<KubaiIcon {icon} size={32} color="${color}"${tone ? ' badgeColor="semantic"' : ""} />`,
    solid: `${make("kubai-icons-solid")}\n\n// ${jsx}`,
    html: still,
    js: `import { createIcon } from "kubai-icons";\n\nconst icon = ${icon};\n\ndocument.body.append(createIcon(icon, { size: 32, color: "${color}"${tone ? ', badgeColor: "semantic"' : ""} }));`,
  };
}
