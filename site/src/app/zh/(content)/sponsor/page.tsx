import Link from "next/link";
import { Banner, Prose, Title } from "@/components/docs/prose";
import { AuthorCard } from "@/components/follow-button";
import { card } from "@/components/kit/styles";
import { SponsorPay, Stats } from "@/components/sponsor-offer";
import { pageMeta } from "@/lib/seo";
import { AUTHOR_MESSAGE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = pageMeta({ title: "赞助 Kubai Icons", path: "/zh/sponsor/", description: "赞助 Kubai Icons 的权益说明：首页赞助位和合作伙伴页卡片各包含什么、价格多少，以及网站的访问数据。" });

export default function Page() {
  return (
    <Prose>
      <Banner name="sponsor" />
      <Title lead="Kubai Icons 免费使用。你的赞助会支持项目持续更新，你的产品也会展示给网站访客。">赞助 Kubai Icons</Title>
      <h2>首页赞助</h2>
      <ul className="space-y-2">
        <li>在首页展示你的 Logo、名称和一句介绍，并链接到你的网站。</li>
        <li>在文档页和图标详情页轮换展示，每页展示一家赞助商。</li>
        <li>网站的所有语言版本都会展示，介绍文字会翻译成对应语言。</li>
        <li>在 GitHub 仓库的 README 中展示你的 Logo。</li>
        <li>在 X 上发布一条介绍你的产品的宣传帖子。</li>
        <li>共三个位置，可按月或按年付费，订阅期间持续展示。</li>
      </ul>
      <SponsorPay kind="home" />
      <h2>合作伙伴</h2>
      <ul className="space-y-2">
        <li>在<Link href="/zh/links/">合作伙伴页</Link>展示一张卡片，包含网站预览图、名称和链接。</li>
        <li>一次性付款，长期展示。</li>
      </ul>
      <SponsorPay kind="partner" />
      <h2>访问数据</h2>
      <Stats className="sm:grid-cols-3" />
      <AuthorCard place="sponsor_page" className={cn("p-card", card)} />
      <h2>如何开始</h2>
      <p>通过上方按钮付款，然后<a href={AUTHOR_MESSAGE}>在 X 上发送私信</a>，附上卡片所需的内容：</p>
      <ul className="space-y-2">
        <li>首页赞助：Logo、一句介绍和链接。</li>
        <li>合作伙伴：链接，以及一张 1200 × 630 像素的预览图（如果有）。</li>
      </ul>
      <p>如有疑问，请在付款前先咨询。</p>
      <h2>链接与许可证</h2>
      <p>赞助方的链接带有 <code>rel=&quot;sponsored&quot;</code>，用于告知搜索引擎这是付费链接。赞助不影响图标的许可证。</p>
      <h2>免费展示你的项目</h2>
      <p>如果你的项目使用了 Kubai Icons，可以免费提交到<Link href="/zh/showcase/">项目墙</Link>。</p>
    </Prose>
  );
}
