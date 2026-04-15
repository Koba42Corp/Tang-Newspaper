INSERT INTO sections (id, name, slug, sort_order, icon) VALUES
  ('sec_front',  'Front Page',           'front-page',     0, '📰'),
  ('sec_news',   'News',                 'news',           1, '🗞️'),
  ('sec_edit',   'Editorials & Opinion', 'editorials',     2, '✍️'),
  ('sec_biz',    'Business & Finance',   'business',       3, '📈'),
  ('sec_sport',  'Sports',               'sports',         4, '⚽'),
  ('sec_ent',    'Entertainment & Arts', 'entertainment',  5, '🎭'),
  ('sec_class',  'Classifieds',          'classifieds',    6, '📋'),
  ('sec_comic',  'Comics & Puzzles',     'comics',         7, '🎨'),
  ('sec_obit',   'Obituaries',           'obituaries',     8, '🕊️'),
  ('sec_comm',   'Community & Events',   'community',      9, '🏘️');

-- Sample front page articles
INSERT INTO articles (id, section_id, title, subtitle, byline, body, excerpt, priority, status, published_at) VALUES
  ('art_001', 'sec_front', 'Tang Newspaper Launches Digital Edition',
   'A new era for community journalism powered by blockchain',
   'Tang Editorial Board',
   'The Tang Newspaper is proud to announce the launch of its digital edition, bringing the timeless tradition of print journalism into the decentralized web. Our newspaper combines the classic broadsheet format with cutting-edge technology: Three.js-powered page-turning animations, physics-reactive text that responds to your cursor, and access gated by Chia blockchain NFTs.

This marks a new chapter in community-driven media. Every story you read has been submitted, reviewed, and published through our decentralized editorial process. NFT holders gain exclusive access to the full paper, while also earning the right to submit their own stories for publication.

The front page features the most important stories of the day, curated by our editorial team. Each section of the paper — from News to Sports to Classifieds — maintains the traditions of print journalism while embracing the possibilities of interactive digital media.

We believe that the future of journalism is decentralized, community-owned, and beautifully designed. Welcome to the Tang Newspaper.',
   'A new era for community journalism powered by blockchain technology.',
   100, 'published', datetime('now')),

  ('art_002', 'sec_front', 'Chia Blockchain Reaches New Milestone',
   'Network growth accelerates as NFT ecosystem expands',
   'Sarah Chen',
   'The Chia blockchain network has reached a significant milestone this quarter, with total netspace growing by 15% and NFT transaction volume doubling compared to the previous period. The growth is attributed to increased adoption of the NFT1 standard and the proliferation of community-driven projects built on the platform.

Industry analysts note that Chia''s proof-of-space-and-time consensus mechanism continues to attract environmentally conscious developers and users who are seeking alternatives to proof-of-work blockchains. The network''s low energy consumption and accessible farming model have positioned it as a leader in sustainable blockchain technology.

Several major projects have launched on Chia this quarter, including decentralized identity solutions, cross-chain bridges, and community governance platforms. The ecosystem''s growth suggests strong momentum heading into the next quarter.',
   'Network growth accelerates as NFT ecosystem expands with 15% netspace increase.',
   90, 'published', datetime('now')),

  ('art_003', 'sec_front', 'Local Community Garden Opens Spring Season',
   NULL,
   'Maria Rodriguez',
   'The downtown community garden officially opened its gates for the spring planting season this weekend, welcoming over 200 registered gardeners to their plots. The garden, now in its fifth year, has become a cornerstone of neighborhood life, providing fresh produce and a gathering place for residents of all ages.

This year''s season brings several improvements, including a new drip irrigation system, expanded composting facilities, and a dedicated children''s learning garden. Local businesses have sponsored tool libraries and seed exchanges to support new gardeners.

Garden coordinator Tom Mitchell expressed enthusiasm about the growing participation: the waitlist for plots has tripled since last year, reflecting the community''s deepening investment in local food production and green spaces.',
   'Over 200 gardeners welcome spring with new plots and improved facilities.',
   80, 'published', datetime('now'));

-- News section articles
INSERT INTO articles (id, section_id, title, subtitle, byline, body, priority, status, published_at) VALUES
  ('art_004', 'sec_news', 'City Council Approves New Transit Plan',
   'Light rail expansion to connect three neighborhoods by 2029',
   'James Wilson',
   'In a landmark 7-2 vote Tuesday evening, the City Council approved a comprehensive transit expansion plan that will bring light rail service to three underserved neighborhoods. The $2.4 billion project, funded through a combination of federal grants and local bonds, is expected to begin construction next spring.

The new routes will connect the Eastside, Riverside, and Highland districts to the existing downtown transit hub, reducing commute times by an estimated 35% for nearly 50,000 daily commuters. The plan also includes dedicated bus rapid transit lanes and 12 new park-and-ride facilities.

Council members who supported the measure cited its potential to reduce traffic congestion, lower carbon emissions, and stimulate economic development along the corridors. Opposition centered on construction disruption and cost overruns from previous projects.

Public comment during the hearing was overwhelmingly supportive, with residents from affected neighborhoods describing the plan as long overdue.',
   70, 'published', datetime('now')),

  ('art_005', 'sec_news', 'Tech Sector Sees Surge in AI-Related Hiring',
   NULL,
   'David Park',
   'Local technology companies posted a record number of AI-related job openings this quarter, according to data from the Regional Economic Development Council. The surge reflects a broader national trend as businesses across industries race to integrate artificial intelligence into their operations.

Software engineering roles with AI and machine learning specializations now account for nearly 40% of all tech job postings in the metro area, up from just 15% two years ago. Salaries for senior AI engineers have risen by an average of 22% year-over-year.

Several established firms have announced new AI research labs in the region, attracted by the area''s strong university pipeline and lower cost of living compared to traditional tech hubs. Startups in the AI space have also seen increased venture capital investment.',
   60, 'published', datetime('now'));

-- Editorials
INSERT INTO articles (id, section_id, title, subtitle, byline, body, priority, status, published_at) VALUES
  ('art_006', 'sec_edit', 'The Promise and Peril of Decentralized Media',
   'Why blockchain-based journalism matters now more than ever',
   'Editorial Board',
   'As traditional media companies face unprecedented economic pressures, the emergence of decentralized media platforms offers both hope and uncertainty. The Tang Newspaper stands at this frontier, experimenting with a model where content is community-submitted, access is token-gated, and editorial decisions are transparent.

The promise is clear: a media ecosystem that is resilient against censorship, owned by its community rather than corporate shareholders, and economically sustainable through direct reader support rather than advertising. When readers hold NFTs that grant access, they become stakeholders with a vested interest in the publication''s quality and integrity.

But the perils are equally real. Decentralized moderation is hard. Ensuring journalistic standards without traditional editorial hierarchies requires new frameworks for accountability. Token-gating access raises questions about information equity — should important news be available only to those who can afford an NFT?

We don''t claim to have all the answers. What we do have is a commitment to experimenting openly, learning from our community, and building something that proves journalism can thrive outside the corporate model. The Tang Newspaper is not just a publication; it''s a hypothesis about the future of information.',
   80, 'published', datetime('now'));

-- Sports
INSERT INTO articles (id, section_id, title, subtitle, byline, body, priority, status, published_at) VALUES
  ('art_007', 'sec_sport', 'Eagles Clinch Playoff Berth with Dramatic Win',
   'Last-second field goal seals 24-21 victory over Ravens',
   'Mike Thompson',
   'The Eagles secured their first playoff berth in three seasons with a heart-stopping 24-21 victory over the Ravens on Sunday, clinched by a 47-yard field goal as time expired. The sold-out stadium erupted as kicker Jake Morrison''s kick split the uprights, capping a dramatic fourth-quarter comeback.

Trailing 21-10 entering the final period, the Eagles mounted a furious rally led by quarterback Marcus Williams, who threw for 312 yards and two touchdowns on the day. His 28-yard strike to rookie receiver DeShawn Carter with 4:23 remaining tied the game and electrified the home crowd.

The defense then forced a crucial three-and-out, giving the offense the ball at their own 35-yard line with 1:47 left. A composed Williams marched the team 32 yards in six plays, setting up Morrison''s heroic kick.

Head coach Lisa Chen praised the team''s resilience in her postgame remarks, calling it the most complete team win of the season.',
   90, 'published', datetime('now'));

-- Classifieds
INSERT INTO articles (id, section_id, title, byline, body, priority, status, published_at) VALUES
  ('art_008', 'sec_class', 'FOR SALE: Vintage Typewriter Collection',
   'Classifieds',
   'Estate sale: Collection of 12 vintage typewriters including 1952 Royal Quiet De Luxe, 1960 Olivetti Lettera 32, and 1948 Smith Corona Sterling. All in working condition with original cases. Serious collectors only. $3,500 for complete collection or will consider individual sales. Contact: vintagekeys@tangmail.com',
   50, 'published', datetime('now')),

  ('art_009', 'sec_class', 'HELP WANTED: Community Garden Coordinator',
   'Classifieds',
   'Part-time position (20 hrs/week) coordinating activities at the Downtown Community Garden. Responsibilities include plot assignment, volunteer management, event planning, and grant writing. Experience in urban agriculture and community organizing preferred. $22/hour. Apply by April 30. Send resume to garden@community.org',
   50, 'published', datetime('now')),

  ('art_010', 'sec_class', 'APARTMENT FOR RENT: Riverside Loft',
   'Classifieds',
   'Spacious 2BR loft in historic Riverside Building. 1,200 sq ft, exposed brick, original hardwood floors, updated kitchen with stainless appliances. Walking distance to transit, shops, and waterfront park. $1,850/month includes water and garbage. Available May 1. No smoking. Pets negotiable. Contact landlord: riverside.lofts@tangmail.com',
   50, 'published', datetime('now'));

-- Entertainment
INSERT INTO articles (id, section_id, title, subtitle, byline, body, priority, status, published_at) VALUES
  ('art_011', 'sec_ent', 'Spring Arts Festival Returns with Expanded Lineup',
   'Three-day celebration features 60 artists, live music, and interactive installations',
   'Elena Vasquez',
   'The annual Spring Arts Festival returns to Memorial Park this weekend with its most ambitious program yet. Over 60 local and regional artists will showcase work spanning painting, sculpture, digital art, ceramics, and mixed media across three days of exhibitions, performances, and workshops.

This year''s festival theme, "Connections," explores the intersection of traditional craft and digital expression. Highlights include an interactive light installation by renowned artist Yuki Tanaka, live printmaking demonstrations, and a collaborative mural project open to all attendees.

Musical performances on the main stage feature a diverse lineup including the city''s own jazz ensemble The Night Owls, indie folk band Cedar & Stone, and DJ collective Digital Roots. Food vendors from 15 local restaurants will offer everything from farm-to-table fare to global street food.

Admission is free for children under 12. Adult passes are $15 for a single day or $35 for the full weekend. All proceeds benefit the Community Arts Education Fund.',
   70, 'published', datetime('now'));

-- Community
INSERT INTO articles (id, section_id, title, byline, body, priority, status, published_at) VALUES
  ('art_012', 'sec_comm', 'Upcoming Community Events',
   'Community Calendar',
   'APRIL 18 — Neighborhood Cleanup Day: Join volunteers at Riverside Park, 9am-12pm. Gloves and bags provided. APRIL 20 — Farmers Market Opening Day: Fresh produce, baked goods, and crafts at Town Square, 8am-1pm. Every Saturday through October. APRIL 22 — Earth Day Celebration: Tree planting ceremony at Central Park, 10am. Guest speaker Dr. Maria Santos on urban ecology. APRIL 25 — School Board Public Forum: Discussion of proposed budget for 2026-27 school year. City Hall, 7pm. All residents welcome. APRIL 27 — Community Potluck: Bring a dish to share! Riverside Community Center, 5-8pm. Theme: Spring Flavors.',
   60, 'published', datetime('now'));
