import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuArrowRight as ArrowRight,
  LuCalendar as Calendar,
  LuImage as ImageIcon,
  LuPlus as Plus,
  LuShoppingBag as ShoppingBag,
  LuSparkles as Sparkles,
  LuUsers as Users,
  LuVideo as Video,
} from "react-icons/lu";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { fetchBrowsableCommunities } from "../../../../api/communities";
import { fetchChannels } from "../../../../api/channels";
import { useAuth } from "../../../../context/AuthContext";
import { communitySegment } from "../../../../shared/services/entityLinks";
import { formatCount } from "../../../../shared/utils/format";
import { ChannelIconGlyph } from "../../../../shared/constants/channelIcons.jsx";
import { EXPLORE_PATH, FEED_PATH } from "../../../../shared/constants/paths";
import { displayImageUrl } from "../../../../shared/utils/imageUrl";
import appQr from "../../../../assets/App-qr.png";

const APP_STORE_URL =
  "https://apps.apple.com/us/app/fointer/id6833367386";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.fointer.app";

const FEATURES = [
  {
    icon: Users,
    text: "Discover communities and conversations around your interests.",
  },
  {
    icon: Sparkles,
    text: "Connect with people who share your passions.",
  },
  {
    icon: Calendar,
    text: "Discuss events before, during and after they happen.",
  },
  {
    icon: Plus,
    text: "Create your own communities and invite others to join.",
  },
  {
    icon: ImageIcon,
    text: "Share ideas, photos, videos, questions and opinions.",
  },
  {
    icon: Video,
    text: "Watch Together with friends and communities during live events.",
  },
  {
    icon: ShoppingBag,
    text: "Discover & Sell goods and services through the Fointer Marketplace.",
  },
];

const SHELL = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

function PrimaryButton({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto h-12 px-6 rounded-lg bg-fo-accent text-black text-sm font-semibold hover:bg-fo-accent-hover transition-colors"
    >
      {children}
    </Link>
  );
}

function SecondaryButton({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto h-12 px-6 rounded-lg border border-fo-border text-fo-text text-sm font-semibold hover:border-fo-accent/40 hover:text-fo-accent transition-colors"
    >
      {children}
    </Link>
  );
}

function communityChannelName(community) {
  const channel = community?.channel;
  if (!channel) return "";
  if (typeof channel === "string") return channel;
  return channel.name || "";
}

function CommunityThumb({ community, name }) {
  if (community?.coverImage) {
    return (
      <img
        src={displayImageUrl(community.coverImage, 96)}
        alt=""
        width={40}
        height={40}
        decoding="async"
        className="w-10 h-10 rounded-xl object-cover"
      />
    );
  }
  return (
    <div className="w-10 h-10 rounded-xl bg-fo-surface-3 text-fo-accent flex items-center justify-center font-semibold">
      {(name || "?").charAt(0).toUpperCase()}
    </div>
  );
}

function HeroPreview({ communities, loading }) {
  const preview = communities.slice(0, 4);
  const channels = [
    ...new Set(preview.map(communityChannelName).filter(Boolean)),
  ].slice(0, 4);

  return (
    <div className="relative rounded-xl border border-fo-border bg-fo-surface p-4 sm:p-6 min-w-0">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-sm font-semibold text-fo-text">Communities</p>
            <p className="text-xs text-fo-subtle mt-0.5">
              Around what you love
            </p>
          </div>
          <Link
            to={EXPLORE_PATH}
            className="text-[11px] font-medium text-fo-accent bg-fo-accent/10 border border-fo-accent/20 px-2.5 py-1 rounded-full hover:bg-fo-accent/15 shrink-0"
          >
            Explore
          </Link>
        </div>

        {channels.length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-5">
            {channels.map((tag) => (
              <span
                key={tag}
                className="text-xs text-fo-muted bg-fo-surface-hover border border-fo-border rounded-full px-3 py-1"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        <div className="space-y-2.5">
          {loading ? (
            [0, 1, 2, 3].map((key) => (
              <div
                key={key}
                className="h-[58px] rounded-2xl bg-fo-surface-hover border border-fo-border animate-pulse"
              />
            ))
          ) : preview.length === 0 ? (
            <p className="text-sm text-fo-subtle py-6 text-center">
              Public communities will show up here as they are created.
            </p>
          ) : (
            preview.map((community, index) => {
              const segment = communitySegment(community) || community.id;
              const name = community.name || "Community";
              const channel = communityChannelName(community);
              return (
                <Link
                  key={community.id || segment}
                  to={`/communities/${segment}`}
                  className="flex items-center gap-3 rounded-2xl bg-fo-surface-hover border border-fo-border p-3 hover:border-fo-accent/35 transition-colors"
                >
                  <CommunityThumb community={community} name={name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-fo-text truncate">
                      {name}
                    </p>
                    <p className="text-xs text-fo-subtle truncate">
                      {channel ||
                        community.description ||
                        `${formatCount(community.memberCount || 0)} members`}
                    </p>
                  </div>
                  {index === 0 ? (
                    <span className="hidden sm:inline text-[10px] text-fo-accent font-medium">
                      Popular
                    </span>
                  ) : (
                    <span className="hidden sm:inline text-[10px] text-fo-subtle">
                      {formatCount(community.memberCount || 0)}
                    </span>
                  )}
                </Link>
              );
            })
          )}
        </div>
    </div>
  );
}

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const [channels, setChannels] = useState([]);
  const [channelsLoading, setChannelsLoading] = useState(true);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Fointer — Find Your Interests. Find Your Community.";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (window.location.hash !== "#app-download") return undefined;
    const timer = window.setTimeout(() => {
      document.getElementById("app-download")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setCommunitiesLoading(true);
      try {
        const data = await fetchBrowsableCommunities({
          limit: 6,
          sortBy: "members",
        });
        if (!cancelled) setCommunities(data?.communities || []);
      } catch {
        if (!cancelled) setCommunities([]);
      } finally {
        if (!cancelled) setCommunitiesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setChannelsLoading(true);
      try {
        const data = await fetchChannels();
        if (!cancelled) setChannels(data?.channels || []);
      } catch {
        if (!cancelled) setChannels([]);
      } finally {
        if (!cancelled) setChannelsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-fo-bg text-fo-text overflow-x-hidden">
      <section className="pt-8 sm:pt-16 lg:pt-20 pb-12 sm:pb-16 lg:pb-24">
        <div className={`${SHELL} grid lg:grid-cols-2 gap-8 lg:gap-16 items-center`}>
          <div className="min-w-0">
            <h1 className="text-[1.75rem] sm:text-5xl lg:text-[64px] font-semibold tracking-tight leading-[1.15] sm:leading-[1.08] text-fo-text">
              Find Your Interests.{' '}
              <span className="sm:block">Find Your Community.</span>
            </h1>
            <p className="mt-4 sm:mt-5 text-[15px] sm:text-lg text-fo-muted max-w-xl leading-relaxed">
              Fointer - from FOcused INTERests - brings people together around
              the things they care about.
            </p>
            <p className="mt-3 sm:mt-4 text-[15px] sm:text-base text-fo-muted max-w-xl leading-relaxed">
              Discover communities built around your interests, hobbies and
              passions. Share ideas, join conversations, follow live events,
              connect with people who share your interests, or create a
              community of your own.
            </p>
            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-fo-subtle max-w-xl">
              Whatever you&apos;re into, there&apos;s a place for you on Fointer.
            </p>
            {isAuthenticated ? (
              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3">
                <PrimaryButton to={FEED_PATH}>
                  Go to Feed <ArrowRight size={16} />
                </PrimaryButton>
                <SecondaryButton to={EXPLORE_PATH}>
                  Explore Communities
                </SecondaryButton>
              </div>
            ) : (
              <>
                <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3">
                  <PrimaryButton to="/signup">
                    Join Fointer <ArrowRight size={16} />
                  </PrimaryButton>
                  <SecondaryButton to={EXPLORE_PATH}>
                    Explore Communities
                  </SecondaryButton>
                </div>
                <p className="mt-5 text-sm text-fo-subtle">
                  Already a Fointer?{" "}
                  <Link
                    to="/login"
                    className="text-fo-accent font-medium hover:underline"
                  >
                    Log in
                  </Link>
                </p>
              </>
            )}
          </div>

          <div className="min-w-0">
            <HeroPreview
              communities={communities}
              loading={communitiesLoading}
            />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 border-t border-fo-border">
        <div className={SHELL}>
          <div className="max-w-3xl min-w-0">
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-fo-text leading-tight">
              What are you into?
            </h2>
            <p className="mt-4 text-base sm:text-lg text-fo-muted leading-relaxed">
              Sports. Music. Entertainment. Politics. Business. Technology.
              Fashion. Books. Travel. Schools. Professional groups. Families.
              Towns and communities - and just about anything else.
            </p>
            <p className="mt-4 text-fo-muted leading-relaxed">
              Fointer turns focused interests into communities. Join the
              conversation, share what you know, discover what others are
              saying, and connect with people who care about the same things
              you do.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {channelsLoading ? (
              [0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
                <div
                  key={key}
                  className="rounded-2xl border border-fo-border bg-fo-surface p-5 h-36 animate-pulse"
                />
              ))
            ) : channels.length === 0 ? (
              <p className="sm:col-span-2 lg:col-span-4 text-sm text-fo-subtle">
                Channels will appear here as they are added.
              </p>
            ) : (
              channels.slice(0, 8).map((channel) => {
                const name = channel.name || "Channel";
                return (
                  <Link
                    key={channel.id || name}
                    to={`${EXPLORE_PATH}?channel=${encodeURIComponent(name)}`}
                    className="group rounded-2xl border border-fo-border bg-fo-surface p-5 hover:border-fo-accent/35 hover:bg-fo-surface-hover transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-fo-accent/10 text-fo-accent flex items-center justify-center mb-4">
                      <ChannelIconGlyph icon={channel.icon} size={20} />
                    </div>
                    <h3 className="text-base font-semibold text-fo-text group-hover:text-fo-accent transition-colors">
                      {name}
                    </h3>
                    <p className="mt-1.5 text-sm text-fo-subtle leading-relaxed">
                      Communities and conversations around {name.toLowerCase()}.
                    </p>
                  </Link>
                );
              })
            )}
          </div>
          {!channelsLoading && channels.length > 8 ? (
            <div className="mt-6 flex justify-center">
              <Link
                to="/communities"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-fo-border text-sm font-semibold text-fo-text hover:border-fo-accent/40 hover:text-fo-accent transition-colors"
              >
                View more <ArrowRight size={16} />
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 border-t border-fo-border">
        <div className={SHELL}>
          <div className="max-w-3xl min-w-0">
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-fo-text leading-tight">
              More than a social feed
            </h2>
            <p className="mt-4 text-fo-muted leading-relaxed">
              On Fointer, you don&apos;t just follow people - you participate in
              communities built around what matters to you.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="rounded-2xl border border-fo-border bg-fo-surface p-5 sm:p-6"
                >
                  <div className="w-10 h-10 rounded-xl bg-fo-accent/10 text-fo-accent flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <p className="text-sm text-fo-muted leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {!communitiesLoading && communities.length > 0 ? (
        <section className="py-12 sm:py-16 lg:py-24 border-t border-fo-border">
          <div className={SHELL}>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-fo-accent">Active communities</p>
                <h2 className="mt-3 text-2xl sm:text-4xl font-semibold tracking-tight text-fo-text leading-tight">
                  Find the people who share it.
                </h2>
              </div>
              <Link
                to={EXPLORE_PATH}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-fo-accent hover:underline"
              >
                Explore all <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-10 divide-y divide-fo-border border border-fo-border rounded-2xl overflow-hidden bg-fo-surface">
              {communities.map((community) => {
                const segment = communitySegment(community) || community.id;
                const name = community.name || "Community";
                return (
                  <Link
                    key={community.id || segment}
                    to={`/communities/${segment}`}
                    className="flex items-center gap-4 px-4 sm:px-5 py-4 hover:bg-fo-surface-hover transition-colors"
                  >
                    {community.coverImage ? (
                      <img
                        src={displayImageUrl(community.coverImage, 96)}
                        alt=""
                        width={44}
                        height={44}
                        decoding="async"
                        className="w-11 h-11 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-fo-surface-3 text-fo-accent flex items-center justify-center font-semibold shrink-0">
                        {name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-fo-text truncate">{name}</p>
                      {community.description ? (
                        <p className="text-xs text-fo-subtle truncate mt-0.5">
                          {community.description}
                        </p>
                      ) : null}
                    </div>
                    {typeof community.memberCount === "number" ? (
                      <p className="hidden sm:block text-xs text-fo-muted shrink-0">
                        {formatCount(community.memberCount)} members
                      </p>
                    ) : null}
                    <ArrowRight size={16} className="text-fo-subtle shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className="py-12 sm:py-16 lg:py-24 border-t border-fo-border">
        <div className={`${SHELL} grid lg:grid-cols-2 gap-8 lg:gap-20 items-center`}>
          <div className="min-w-0">
            <p className="text-sm font-medium text-fo-accent inline-flex items-center gap-2">
              <ShoppingBag size={14} /> Fointer Marketplace
            </p>
            <h2 className="mt-3 text-2xl sm:text-4xl font-semibold tracking-tight text-fo-text leading-tight">
              Discover and sell — without losing the community.
            </h2>
            <p className="mt-4 text-fo-muted leading-relaxed max-w-lg">
              The Marketplace is an important way Fointers share goods and
              services around their interests. It supports the community. It is
              not what Fointer is.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <PrimaryButton to="/marketplace">Browse Marketplace</PrimaryButton>
              {!isAuthenticated ? (
                <SecondaryButton to="/signup">Join Fointer</SecondaryButton>
              ) : null}
            </div>
          </div>
          <div className="rounded-2xl sm:rounded-3xl border border-fo-border bg-fo-surface p-5 sm:p-8 min-w-0">
            <p className="text-sm font-semibold text-fo-text">Around your interests</p>
            <div className="mt-5 space-y-3">
              {[
                "Goods from people in your communities",
                "Services tied to hobbies and skills",
                "Always secondary to the conversation",
              ].map((line) => (
                <div
                  key={line}
                  className="flex items-start gap-3 text-sm text-fo-muted"
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-fo-accent shrink-0" />
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 border-t border-fo-border">
        <div className={`${SHELL} grid lg:grid-cols-2 gap-8 lg:gap-20`}>
          <div className="min-w-0">
            <p className="text-sm font-medium text-fo-accent">FOINTER</p>
            <h2 className="mt-3 text-2xl sm:text-4xl font-semibold tracking-tight text-fo-text leading-tight">
              <span className="text-fo-accent">FO</span>cused +{" "}
              <span className="text-fo-accent">INTER</span>ests
            </h2>
            <p className="mt-4 text-fo-muted leading-relaxed">
              Your interests. Your communities. Your conversations.
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-fo-accent">Our mission</p>
            <p className="mt-4 text-lg text-fo-muted leading-relaxed">
              To bring community, belonging and empowerment to everyone by
              connecting people through the interests, hobbies and passions that
              matter to them.
            </p>
            <p className="mt-6 text-sm text-fo-subtle">
              Find what interests you. Find the people who share it. Join the
              conversation.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-20 lg:pb-28">
        <div className={SHELL}>
          <div className="rounded-2xl sm:rounded-3xl bg-fo-accent px-5 py-8 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-fo-bg leading-tight">
                Find your place on Fointer.
              </h2>
              <p className="mt-3 text-fo-bg/75 max-w-md text-sm sm:text-base">
                Join communities built around what you care about — or start one
                of your own.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={FEED_PATH}
                      className="inline-flex items-center justify-center w-full sm:w-auto h-12 px-6 rounded-lg bg-fo-bg text-fo-accent text-sm font-semibold hover:bg-fo-surface-hover transition-colors"
                    >
                      Go to Feed
                    </Link>
                    <Link
                      to={EXPLORE_PATH}
                      className="inline-flex items-center justify-center w-full sm:w-auto h-12 px-6 rounded-lg border border-fo-bg/20 text-fo-bg text-sm font-semibold hover:bg-fo-bg/5 transition-colors"
                    >
                      Explore communities
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="inline-flex items-center justify-center w-full sm:w-auto h-12 px-6 rounded-lg bg-fo-bg text-fo-accent text-sm font-semibold hover:bg-fo-surface-hover transition-colors"
                    >
                      Join Fointer
                    </Link>
                    <Link
                      to={EXPLORE_PATH}
                      className="inline-flex items-center justify-center w-full sm:w-auto h-12 px-6 rounded-lg border border-fo-bg/20 text-fo-bg text-sm font-semibold hover:bg-fo-bg/5 transition-colors"
                    >
                      Explore communities
                    </Link>
                  </>
                )}
              </div>
            </div>

              <div
                id="app-download"
                className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6 shrink-0 scroll-mt-24"
              >
                <div className="rounded-xl bg-fo-bg p-2.5 shadow-sm">
                <img
                  src={appQr}
                  alt="Scan to download the Fointer app"
                  width={128}
                  height={128}
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain"
                />
              </div>
              <div className="flex flex-col items-center sm:items-start gap-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-fo-bg/70">
                  Get the app
                </p>
                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 w-full min-w-[11.5rem] h-11 px-3.5 rounded-lg bg-fo-bg text-fo-text text-sm font-semibold hover:bg-fo-surface-hover transition-colors"
                >
                  <FaApple className="w-5 h-5 shrink-0" aria-hidden />
                  <span className="leading-tight text-left">
                    <span className="block text-[10px] font-medium opacity-70">
                      Download on the
                    </span>
                    App Store
                  </span>
                </a>
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 w-full min-w-[11.5rem] h-11 px-3.5 rounded-lg bg-fo-bg text-fo-text text-sm font-semibold hover:bg-fo-surface-hover transition-colors"
                >
                  <FaGooglePlay className="w-5 h-5 shrink-0" aria-hidden />
                  <span className="leading-tight text-left">
                    <span className="block text-[10px] font-medium opacity-70">
                      Get it on
                    </span>
                    Google Play
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}