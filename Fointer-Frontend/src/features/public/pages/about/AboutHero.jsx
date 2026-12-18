const Section = ({ title, children }) => (
  <section className="bg-fo-surface/90 border border-fo-accent/25 rounded-3xl p-6 sm:p-10 backdrop-blur-md shadow-2xl">
    <h2 className="text-2xl sm:text-3xl font-serif text-fo-text border-b border-fo-border pb-4 mb-6">
      {title}
    </h2>
    <div className="space-y-4 text-sm sm:text-base text-fo-muted font-light leading-relaxed">
      {children}
    </div>
  </section>
);

const Subhead = ({ children }) => (
  <h3 className="text-lg sm:text-xl font-serif text-fo-text pt-2">{children}</h3>
);

const AboutHero = () => {
  return (
    <div className="bg-fo-bg text-fo-text min-h-screen py-16 font-sans relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-fo-accent/10 rounded-full blur-[180px] pointer-events-none z-0" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10 pt-16">
        <header className="text-center space-y-5">
          <span className="text-[11px] font-semibold tracking-[0.25em] text-fo-accent uppercase px-4 py-1.5 rounded-full border border-fo-accent/30 bg-fo-surface/80 inline-block backdrop-blur-md">
            About Us
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif text-fo-text leading-tight">
            Your Interests. Your People.{" "}
            <span className="italic font-normal text-fo-accent">Your Opportunities.</span>
          </h1>
          <p className="text-sm sm:text-base text-fo-muted font-light leading-relaxed">
            Welcome to Fointer, an interest-based digital platform connecting people, communities, professionals, consumers and businesses through shared interests and opportunities.
          </p>
          <p className="text-sm sm:text-base text-fo-muted font-light leading-relaxed">
            The name Fointer is derived from FOcused INTERests, reflecting our belief that shared interests are a powerful foundation for meaningful relationships, knowledge exchange, professional development and commercial opportunities. Fointer goes beyond conventional social networking by bringing community engagement, professional networking, lifestyle interests and commerce together within an integrated digital ecosystem.
          </p>
        </header>

        <Section title="Who We Are">
          <p>
            Fointer Networks is a business initiative and trade name of Solebizness, LLC, a limited liability company registered in the United States of America. Solebizness, LLC, doing business as Fointer Networks, owns and operates the Fointer digital platform, accessible at{" "}
            <a href="https://www.fointer.net" className="text-fo-accent hover:underline">www.fointer.net</a>{" "}
            and through its associated mobile applications.
          </p>
          <p>
            Solebizness Nigeria Limited, a registered Nigerian company, supports Fointer’s African operations through regional business relationships, commercial partnerships and operational development. Solebizness, LLC supports Fointer’s operations in markets outside Africa.
          </p>
          <p>
            Through these operating entities, Fointer seeks to build a globally connected ecosystem that accommodates the unique needs, cultures and commercial environments of its diverse markets.
          </p>
        </Section>

        <Section title="Our Mission">
          <p>
            Our mission is to connect people, interests and commerce by providing an integrated digital environment where individuals, professionals, entrepreneurs and businesses can discover communities, build meaningful relationships, exchange knowledge and pursue economic opportunities.
          </p>
        </Section>

        <Section title="Our Vision">
          <p>
            Our vision is to become a globally recognized interest-based networking and commerce platform that bridges geographical, cultural, professional and commercial boundaries. While Africa represents the inaugural epicenter of our business initiative, our vision, audience and marketplace are global.
          </p>
        </Section>

        <Section title="The Fointer Ecosystem">
          <p>
            Fointer is built around four interconnected dimensions of human interaction and economic activity.
          </p>
          <Subhead>Consumer Networking</Subhead>
          <p>
            Connect with individuals who share similar interests, preferences and purchasing needs. Discover products and services, exchange experiences, obtain recommendations and make more informed consumer decisions.
          </p>
          <Subhead>Professional Networking</Subhead>
          <p>
            Build meaningful professional relationships, exchange industry knowledge, showcase expertise, discover career opportunities and connect with individuals and organizations across professional disciplines.
          </p>
          <Subhead>Lifestyle Communities</Subhead>
          <p>
            Explore your passions, hobbies, cultural interests and everyday experiences. Create or join communities dedicated to subjects that matter to you, including sports, entertainment, travel, technology, education, food, fashion, culture and personal development.
          </p>
          <Subhead>Business and Commerce</Subhead>
          <p>
            Discover commercial opportunities, promote products and services, connect with potential customers, establish business relationships and participate in an integrated digital marketplace.
          </p>
        </Section>

        <Section title="What Fointer Offers">
          <Subhead>Interest-Based Communities</Subhead>
          <p>
            Create, discover and participate in communities organized around shared interests, professional disciplines, cultural affiliations, business activities and lifestyle preferences.
          </p>
          <Subhead>Content Creation and Sharing</Subhead>
          <p>
            Express yourself, share your knowledge and experiences, publish photos and videos, participate in discussions and contribute meaningful content to your communities.
          </p>
          <Subhead>Communication and Networking</Subhead>
          <p>
            Build and maintain relationships through interactive discussions, direct messaging, following other users and other communication tools designed to facilitate meaningful engagement.
          </p>
          <Subhead>Fointer Marketplace</Subhead>
          <p>
            Discover, buy, sell and promote products and services within an integrated marketplace that connects consumers, entrepreneurs and businesses. The marketplace complements Fointer’s interest-based communities, creating opportunities for businesses to reach audiences with relevant interests and purchasing needs.
          </p>
          <Subhead>Branded Vendor Storefronts</Subhead>
          <p>
            Eligible vendors and businesses can establish their own branded digital storefronts within the platform to showcase products, establish an online presence, reach potential customers and participate in the broader Fointer marketplace.
          </p>
          <Subhead>Business Visibility and Promotion</Subhead>
          <p>
            Entrepreneurs, independent professionals, small businesses and established organizations can leverage Fointer to increase their visibility, showcase their expertise, promote their offerings and develop relationships with relevant audiences.
          </p>
          <Subhead>Growth and Engagement Opportunities</Subhead>
          <p>
            Fointer is developing initiatives designed to recognize meaningful participation, content creation, community development, referrals and other activities that contribute to the growth of its ecosystem. As these initiatives evolve, eligible users may benefit from designated engagement and reward programs, subject to applicable program terms and eligibility requirements.
          </p>
        </Section>

        <Section title="Who Is Fointer For?">
          <p>
            Fointer is designed for individuals and organizations seeking meaningful connections and opportunities, including:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Individuals and consumers exploring interests, products and services.</li>
            <li>Professionals seeking to expand their networks and exchange knowledge.</li>
            <li>Entrepreneurs, small businesses, vendors and merchants seeking visibility and customers.</li>
            <li>Content creators seeking to build and engage audiences.</li>
            <li>Students and lifelong learners seeking knowledge and personal development.</li>
            <li>Cultural, family, professional and other membership-based organizations.</li>
            <li>Africans on the continent, the global African diaspora and individuals and businesses throughout the world.</li>
          </ul>
        </Section>

        <Section title="Our Commitment to Africa and the World">
          <p>
            Fointer recognizes Africa’s immense human capital, entrepreneurial spirit, cultural diversity and expanding digital economy. Our initial focus on Africa reflects our commitment to supporting digital inclusion, strengthening connections between African communities and the rest of the world, increasing business visibility and facilitating access to broader commercial opportunities.
          </p>
          <p>
            Fointer is not exclusively an African platform. It is a global initiative that welcomes individuals, professionals, communities and businesses from across the world. Our objective is to build bridges between local interests and global opportunities.
          </p>
        </Section>

        <Section title="Privacy, Safety and Regulatory Compliance">
          <p>
            Fointer is committed to fostering a respectful, inclusive and responsible digital environment. We recognize that operating across multiple jurisdictions requires consideration of different legal and regulatory frameworks, including requirements that may vary among countries, states, provinces and territories.
          </p>
          <p>
            Certain demographic and other user information collected during registration and platform use helps us identify applicable requirements, support regulatory compliance, protect users and facilitate appropriate platform functionality. We are committed to handling personal information responsibly and in accordance with our Privacy Policy and applicable laws.
          </p>
          <p>
            Users are encouraged to familiarize themselves with our Privacy Policy, Terms of Service and Community Guidelines and to contribute to maintaining a safe and respectful environment.
          </p>
        </Section>

        <Section title="Innovation and Continuous Development">
          <p>
            Innovation is central to Fointer’s long-term strategy. We continually seek to enhance community engagement, communication, content discovery, marketplace functionality, business tools and user experience. Our development priorities are guided by user feedback, technological advancements, emerging commercial opportunities and the evolving needs of our global community.
          </p>
        </Section>

        <Section title="Join the Fointer Ecosystem">
          <p>
            Fointer is more than a place to connect. It is an environment in which interests can become relationships, relationships can become opportunities, and opportunities can create value. Explore your interests, build a community, expand your professional network, promote your business and discover new opportunities.
          </p>
          <p className="text-fo-text font-serif text-lg sm:text-xl">
            Connect. Discover. Create. Network. Trade. Grow.
          </p>
        </Section>

        <Section title="Contact Us">
          <p>
            Website:{" "}
            <a href="https://fointer.net" className="text-fo-accent hover:underline">
              https://fointer.net
            </a>
          </p>
          <p>
            General and business inquiries:{" "}
            <a href="mailto:contact@fointer.net" className="text-fo-accent hover:underline">
              contact@fointer.net
            </a>
          </p>
          <p>
            User and technical support:{" "}
            <a href="mailto:support@fointer.net" className="text-fo-accent hover:underline">
              support@fointer.net
            </a>
          </p>
          <p>
            Media and publicity:{" "}
            <a href="mailto:media@fointer.net" className="text-fo-accent hover:underline">
              media@fointer.net
            </a>
          </p>
          <p className="text-fo-text font-serif text-lg sm:text-xl pt-2">
            Africa is our starting point. The world is our marketplace.
          </p>
        </Section>
      </div>
    </div>
  );
};

export default AboutHero;
