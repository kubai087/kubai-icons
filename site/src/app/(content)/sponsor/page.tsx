import Link from "next/link";
import { Banner, Prose, Title } from "@/components/docs/prose";
import { AuthorCard } from "@/components/follow-button";
import { card } from "@/components/kit/styles";
import { SponsorPay, Stats } from "@/components/sponsor-offer";
import { pageMeta } from "@/lib/seo";
import { AUTHOR_MESSAGE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata = pageMeta({ title: "Sponsor Kubai Icons", path: "/sponsor/", description: "What sponsors of Kubai Icons get: a card on the home page or the partners page, what each costs, and how many people visit the site." });

export default function Page() {
  return (
    <Prose>
      <Banner name="sponsor" />
      <Title lead="Kubai Icons is free to use. Sponsors support the work on it, and their products are shown to the people who visit the site.">Sponsor Kubai Icons</Title>
      <h2>Home page sponsor</h2>
      <ul className="space-y-2">
        <li>Your logo, name and a short introduction on the home page, with a link to your site.</li>
        <li>A place on the docs pages and the icon pages too, where the sponsors take turns, one on each page.</li>
        <li>The card appears in every language of the site, with the introduction translated.</li>
        <li>Your logo in the README of the GitHub repository.</li>
        <li>A post on X that introduces your product.</li>
        <li>There are three places. Each is billed monthly or yearly and stays for as long as the subscription runs.</li>
      </ul>
      <SponsorPay kind="home" />
      <h2>Partner</h2>
      <ul className="space-y-2">
        <li>A card on the <Link href="/links/">partners page</Link> with a preview of your site, its name and a link.</li>
        <li>You pay once, and the card stays.</li>
      </ul>
      <SponsorPay kind="partner" />
      <h2>Traffic</h2>
      <Stats className="sm:grid-cols-3" />
      <AuthorCard place="sponsor_page" className={cn("p-card", card)} />
      <h2>How to start</h2>
      <p>Pay with one of the buttons above, then <a href={AUTHOR_MESSAGE}>send a message on X</a> with what the card needs:</p>
      <ul className="space-y-2">
        <li>For the home page: your logo, a short introduction and the link.</li>
        <li>For the partners page: the link, and a preview image of 1200 × 630 pixels if you have one.</li>
      </ul>
      <p>If you have questions, ask before you pay.</p>
      <h2>Links and license</h2>
      <p>Links to sponsors carry <code>rel=&quot;sponsored&quot;</code>, which tells search engines that they are paid for. Sponsoring does not change the license of the icons.</p>
      <h2>Show your project for free</h2>
      <p>If your project uses Kubai Icons, you can submit it to the <Link href="/showcase/">showcase</Link> at no cost.</p>
    </Prose>
  );
}
