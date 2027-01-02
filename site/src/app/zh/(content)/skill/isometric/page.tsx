import Link from "next/link";
import { Banner, Code, Prose, Title } from "@/components/docs/prose";
import { CubeIcon } from "@/components/kit/ui-icons";
import { pageMeta } from "@/lib/seo";
import { askIsoSkillPrompt, installIsoSkillPrompt, ISO_SKILL } from "@/lib/site";

export const metadata = pageMeta({ title: "绘制 2.5D 图标的 Agent Skill", path: "/zh/skill/isometric/", description: "适用于 Claude Code 与 Codex 的 2.5D 图标绘制 Skill：一次绘制得到五种风格的 SVG 图标，可以任意换色，支持静态和悬停动效。" });

export default function Page() {
  return (
    <Prose>
      <Banner name="isometric" />
      <Title icon={<CubeIcon strokeWidth={2.5} />} lead="绘制与图标库风格一致的 2.5D 图标，可用于 Claude Code、Codex 和其他编程 Agent。">
        Kubai Icons Isometric Skill
      </Title>
      <h2>概述</h2>
      <p>Skill 为每项功能选定一个日常物体，用 2.5D 视角绘制一次，再输出五种风格。每种风格都可以换成你的颜色，每个图标都带有轻微的悬停动效。</p>
      <p>本站的全部 <Link href="/zh/icons/isometric/">2.5D 图标</Link>都作为范例包含在内。如果需要的物体已经有了，直接从图标库复制即可，方法见 <Link href="/zh/docs/guides/isometric/">2.5D 图标指南</Link>。平面图标请使用 <Link href="/zh/skill/">Kubai Icons Skill</Link>。</p>
      <h2>安装</h2>
      <p>这个 Skill 是一个独立的文件夹 <a href={ISO_SKILL}>styles/isometric</a>，不需要先安装 Kubai Icons Skill。运行需要 Node 18 或更高版本，自检还需要 Chrome、Chromium 或 Edge。将以下内容粘贴到 Agent 的输入框中：</p>
      <Code lang="prompt" code={installIsoSkillPrompt("zh")} />
      <h2>提出需求</h2>
      <p>可以直接说出物体，也可以让 Agent 阅读项目后自行选择。例如：</p>
      <Code lang="prompt" code={askIsoSkillPrompt("zh")} />
      <p>建议说明以下几点：</p>
      <ul>
        <li><strong>风格</strong>：从下面五种中选一种。没有指定时，Agent 会给出建议并询问。</li>
        <li><strong>颜色</strong>：只需要一个主色，其余颜色由它推导。没有指定时，使用该风格的默认色。</li>
        <li><strong>尺寸</strong>：图标实际显示的大小，范围 64–200 像素。线条粗细随尺寸变化。</li>
        <li><strong>动效</strong>：静态，或悬停时播放。</li>
      </ul>
      <p>形状方正、轮廓清楚的物体效果最好。功能比较抽象时，请说明用什么物体来表示。</p>
      <h2>选择风格</h2>
      <table className="stack-phone">
        <thead><tr><th>风格</th><th>命令中的名称</th><th>外观</th><th>适用场景</th></tr></thead>
        <tbody>
          <tr><td>线稿</td><td><code>draft</code></td><td>浅灰底上的细线，加一处淡淡的点缀色</td><td>文档和内容密集的页面</td></tr>
          <tr><td>点缀</td><td><code>accent</code></td><td>冷灰色加一个主色，地面有投影</td><td>后台、硬件和工业类产品</td></tr>
          <tr><td>柔光</td><td><code>soft</code></td><td>棚拍光影，投影柔和，少量亚克力</td><td>产品页和功能介绍</td></tr>
          <tr><td>棱面</td><td><code>facet</code></td><td>直角、硬边</td><td>技术和数据类产品</td></tr>
          <tr><td>贴纸</td><td><code>sticker</code></td><td>深色描边，内部只有一道渐变</td><td>需要醒目的位置</td></tr>
        </tbody>
      </table>
      <p>一个产品中建议只用一种风格。五种风格共用同一份绘制，以后更换风格不需要重新绘制。</p>
      <h2>导出</h2>
      <p>Agent 会替你导出图标。如需自己导出，在 Skill 文件夹中运行脚本：</p>
      <Code lang="bash" code={`node export.mjs --style soft --only cloud,lock --primary "#0FBF8C" --size 128 --out ./icons`} />
      <ul>
        <li><code>--style</code>：一种风格，或用逗号分隔的多种风格，也可以写 <code>all</code>。多种风格会各放一个文件夹。</li>
        <li><code>--only</code>：图标名。不填时导出全部图标。</li>
        <li><code>--saturation</code>：颜色的纯度，范围 0–1.5，默认 1。</li>
        <li><code>--inner</code>、<code>--edge</code> 和 <code>--outer</code>：内部线条、边缘高光和外轮廓的粗细，范围 0.25–2。边缘高光仅点缀和柔光有，外轮廓仅线稿和贴纸有。</li>
        <li><code>--dark</code>：用于深色页面，仅对柔光有效。</li>
        <li><code>--no-shadow</code>：去掉地面投影，仅对点缀有效。</li>
      </ul>
      <p>脚本导出的是静态 SVG。如需悬停动效，请让 Agent 输出带动效的 SVG：动效是写在文件内部的 CSS，页面上不需要脚本。</p>
      <h2>自检</h2>
      <p>Skill 会检查自己绘制的图标，包括用色比例、投影、动作幅度和是否超出画布，并生成截图供 Agent 逐张查看。没有可用的浏览器时无法自检，Agent 会在交付时说明。</p>
      <p>如需自己查看动效，生成一个预览页，然后打开所选文件夹中的 <code>hover.html</code>：</p>
      <Code lang="bash" code={`node preview.mjs --style all --only cloud,lock --out ./preview`} />
      <h2>许可证</h2>
      <p>Skill 依据 <Link href="/zh/license/">Kubai Icons 许可证</Link>以源码可见的方式提供。使用 Skill 绘制的图标归其作者所有，但不得作为通用图标库发布。</p>
      <p>Skill 附带的图标可免费用于任何产品，但不能作为图标集或图标库发布。</p>
    </Prose>
  );
}
