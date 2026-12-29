/* ==========================================================================
   CEMNT — Structured Site Data (Outlet, Menu Showcase, Events, Gallery)
   Note: Menu items & pricing are curated sample entries for the preview demo.
   ========================================================================== */

window.CEMNT_DATA = {
  brand: {
    name: 'CEMNT',
    tagline: 'Coffee, matcha, and functional brews in the middle of the concrete chaos.',
    phoneDisplay: '+91 80190 47383',
    phoneHref: 'tel:+918019047383',
    whatsappNumber: '918019047383',
    email: 'hello@cemntcafe.in',
    instagram: 'https://www.instagram.com/cemnt.daily/?hl=en',
    instagramHandle: '@cemnt.daily',
    secondaryInstagram: 'https://www.instagram.com/drinksbycemnt/',
    secondaryHandle: '@drinksbycemnt',
    mapsLink: 'https://maps.app.goo.gl/b1ziE3z1rAJKuGti8',
    addressLine1: 'Plot No. 59, Road No. 51, BNR Hills',
    addressLine2: 'Hyderabad, Telangana 500081',
    landmark: 'Near Jubilee Hills & Banjara Hills',
    hours: 'Mon – Sun · 8:00 AM – 12:00 AM'
  },

  reels: [
    {
      id: 'reel-1',
      image: 'assets/images/reel-1.jpg',
      eyebrow: 'ARCHITECTURE',
      title: 'The Blue Spiral',
      caption: 'Raw board-formed concrete cut by our sculptural cobalt blue steel staircase at BNR Hills.'
    },
    {
      id: 'reel-2',
      image: 'assets/images/reel-2.jpg',
      eyebrow: 'SEASONAL DROP',
      title: 'Strawberry Matcha',
      caption: 'Ruby house strawberry compote layered beneath cold milk and hand-whisked ceremonial matcha.'
    },
    {
      id: 'reel-3',
      image: 'assets/images/reel-3.jpg',
      eyebrow: 'SLOW STEEP',
      title: '18-Hour Cold Brew',
      caption: 'Clean, dark, zero-harshness cold brew poured over a single block of crystal-clear ice.'
    },
    {
      id: 'reel-4',
      image: 'assets/images/reel-4.jpg',
      eyebrow: 'ALL-DAY PLATE',
      title: 'Morning Counter',
      caption: 'Country sourdough avocado tartines and laminated butter croissants in warm daylight.'
    }
  ],

  menuCategories: [
    { id: 'all', label: 'All' },
    { id: 'coffee', label: 'Specialty Coffee' },
    { id: 'matcha', label: 'Matcha' },
    { id: 'functional', label: 'Functional Brews' },
    { id: 'seasonal', label: 'Seasonal' },
    { id: 'bites', label: 'Comfort Bites' }
  ],

  menuItems: [
    // --- FEATURED VISUAL SHOWCASE (Each has its own unique bespoke photograph) ---
    {
      id: 'vietnamese-iced',
      featured: true,
      category: 'coffee',
      name: 'Vietnamese Phin Iced Coffee',
      price: '₹270',
      unit: '280 ml · Iced',
      diet: 'veg',
      tag: 'Bestseller',
      tagStyle: 'cobalt',
      image: 'assets/images/menu-vietnamese.jpg',
      description: 'Bold dark-roast extraction slow-dripped over silky condensed milk and dense clear ice on matte cobalt stoneware.',
      notes: 'Dark Caramel · Roasted Walnut · Velvety',
      base: 'House Phin Blend'
    },
    {
      id: 'classic-cold-brew',
      featured: true,
      category: 'coffee',
      name: '18-Hour Black Cold Brew',
      price: '₹240',
      unit: '260 ml · Iced',
      diet: 'veg',
      tag: 'Vegan',
      tagStyle: 'olive',
      image: 'assets/images/menu-coldbrew.jpg',
      description: 'Steeped slow for eighteen hours and served over a single block of crystal-clear ice for a clean, rounded finish.',
      notes: 'Cacao Nib · Brown Sugar · Smooth',
      base: 'Medium-Dark Arabica'
    },
    {
      id: 'matcha-cloud',
      featured: true,
      category: 'matcha',
      name: 'Ceremonial Matcha Latte',
      price: '₹320',
      unit: '300 ml · Iced',
      diet: 'veg',
      tag: 'Matcha',
      tagStyle: 'olive',
      image: 'assets/images/menu-matcha-cloud.jpg',
      description: 'Vibrant hand-whisked first-harvest Uji matcha swirled over chilled milk for a smooth, clean umami lift.',
      notes: 'Sweet Grass · Creamy Umami · Clean',
      base: 'Uji Matcha · Oat Option'
    },
    {
      id: 'strawberry-matcha',
      featured: true,
      category: 'seasonal',
      name: 'Strawberry Matcha Layered',
      price: '₹340',
      unit: '320 ml · Iced',
      diet: 'veg',
      tag: 'Seasonal',
      tagStyle: 'rust',
      image: 'assets/images/menu-strawberry-matcha.jpg',
      description: 'House-macerated strawberry compote layered with chilled milk and freshly whisked emerald matcha.',
      notes: 'Ripe Berry · Sweet Cream · Green Tea',
      base: 'Seasonal Drop · Limited'
    },
    {
      id: 'sourdough-tartine',
      featured: true,
      category: 'bites',
      name: 'Sourdough Avocado Tartine',
      price: '₹360',
      unit: '1 plate · Served Fresh',
      diet: 'nonveg',
      tag: 'Comfort Bite',
      tagStyle: 'rust',
      image: 'assets/images/menu-sourdough.jpg',
      description: 'Country sourdough with sliced avocado, soft-poached egg, microgreens, sea salt, and house chili oil drizzle.',
      notes: 'Creamy · Bright Herb · Mild Heat',
      base: 'Contains Egg · Veg Option'
    },
    {
      id: 'butter-croissant',
      featured: true,
      category: 'bites',
      name: 'Cultured Butter Croissant',
      price: '₹210',
      unit: '1 piece · Warm',
      diet: 'veg',
      tag: 'Bake',
      tagStyle: 'olive',
      image: 'assets/images/menu-croissant.jpg',
      description: 'Three-day fermented, crisp golden lamination baked fresh every morning for a delicate honeycomb crumb.',
      notes: 'Toasted Butter · Flaky Crust',
      base: 'Eggless Bake'
    },

    // --- FULL COUNTER BOARD (Clean architectural text ledger, zero duplicate images) ---
    {
      id: 'pourover-v60',
      featured: false,
      category: 'coffee',
      name: 'Single-Origin V60 Pour-Over',
      price: '₹260',
      unit: '240 ml · Hot / Iced',
      diet: 'veg',
      tag: 'Signature',
      tagStyle: 'cobalt',
      image: 'assets/images/hero-1.jpg',
      description: 'Light-roast Chikmagalur lot brewed clean through glass V60 with bright jasmine and stone-fruit aromatics.',
      notes: 'Jasmine · White Peach · Raw Cane',
      base: '100% Washed Arabica'
    },
    {
      id: 'espresso-tonic',
      featured: false,
      category: 'coffee',
      name: 'Orange Espresso Tonic',
      price: '₹280',
      unit: '300 ml · Iced',
      diet: 'veg',
      tag: 'House Pick',
      tagStyle: 'olive',
      image: 'assets/images/menu-coldbrew.jpg',
      description: 'Double shot pulled over crisp botanical tonic water with dehydrated orange and aromatic bitters.',
      notes: 'Bitter Citrus · Sparkling · Crisp',
      base: 'Double Espresso + Tonic'
    },
    {
      id: 'functional-yuzu',
      featured: false,
      category: 'functional',
      name: 'Yuzu Ginger Reset Fizz',
      price: '₹290',
      unit: '320 ml · Iced',
      diet: 'veg',
      tag: 'Functional',
      tagStyle: 'cobalt',
      image: 'assets/images/menu-matcha-cloud.jpg',
      description: 'Zero-crash botanical spritz combining cold-pressed ginger, yuzu citrus, electrolytes, and sparkling water.',
      notes: 'Zesty · Warming Ginger · Lightly Tart',
      base: 'Adaptogen Citrus Tonic'
    },
    {
      id: 'cacao-adaptogen',
      featured: false,
      category: 'functional',
      name: 'Dark Cacao Focus Oat Latte',
      price: '₹310',
      unit: '300 ml · Hot / Iced',
      diet: 'veg',
      tag: 'Functional',
      tagStyle: 'olive',
      image: 'assets/images/menu-vietnamese.jpg',
      description: 'Single-origin dark cacao whisked with creamy oat milk and subtle warm spice for calm afternoon focus.',
      notes: '70% Dark Cocoa · Earthy · Silky',
      base: 'Dairy-Free · Raw Cacao'
    },
    {
      id: 'matcha-tiramisu',
      featured: false,
      category: 'seasonal',
      name: 'Matcha Mascarpone Tiramisu',
      price: '₹350',
      unit: '1 architectural slice',
      diet: 'veg',
      tag: 'Chef Drop',
      tagStyle: 'rust',
      image: 'assets/images/menu-strawberry-matcha.jpg',
      description: 'Light sponge soaked in ceremonial matcha syrup, layered with whipped mascarpone and dusted emerald green.',
      notes: 'Delicate Bitter · Cloud Cream',
      base: 'Eggless · Limited Batch'
    },
    {
      id: 'brown-butter-cookie',
      featured: false,
      category: 'bites',
      name: 'Sea-Salt Dark Choc Cookie',
      price: '₹190',
      unit: '1 chunky cookie',
      diet: 'veg',
      tag: 'Pairing',
      tagStyle: 'olive',
      image: 'assets/images/menu-croissant.jpg',
      description: 'Nutty brown-butter dough folded with 65% dark chocolate puddles and finished with flaky sea salt.',
      notes: 'Gooey Center · Crisp Edge · Salty-Sweet',
      base: 'Pairs Best w/ V60 or Cold Brew'
    }
  ],

  events: [
    {
      id: 'scorch',
      category: 'music',
      badge: 'Live Music · Community',
      badgeStyle: 'cobalt',
      date: '27 Sep 2026 · Past Highlight',
      title: 'CEMNT × SCORCH',
      image: 'assets/images/bento-events.jpg',
      summary: 'An intimate concrete-room takeover pairing late-evening vinyl sets, indie sounds, and limited-run cold pours inside our BNR Hills space.',
      location: 'Main Floor · BNR Hills'
    },
    {
      id: 'strawberry-drop',
      category: 'seasonal',
      badge: 'Seasonal Menu',
      badgeStyle: 'rust',
      date: 'Winter Drop · Limited Run',
      title: 'Strawberry & Matcha Series',
      image: 'assets/images/menu-strawberry-matcha.jpg',
      summary: 'A short-run seasonal lineup spotlighting ripe strawberry compotes, layered matcha cloud pours, and limited pastry drops.',
      location: 'All-Day Counter'
    },
    {
      id: 'holiday-menu',
      category: 'seasonal',
      badge: 'Holiday Edition',
      badgeStyle: 'rust',
      date: 'December Edition · Annual',
      title: 'Concrete Christmas Brews',
      image: 'assets/images/menu-vietnamese.jpg',
      summary: 'Warm spiced cacao, toasted cinnamon cold brews, and comforting winter bakes designed for slow December evenings on the rooftop.',
      location: 'BNR Hills · 8 AM – 12 AM'
    },
    {
      id: 'private-sessions',
      category: 'community',
      badge: 'Host With Us',
      badgeStyle: 'olive',
      date: 'Open for 2027 Inquiries',
      title: 'Pop-Ups, Listening Nights & Offsites',
      image: 'assets/images/bento-rooftop.jpg',
      summary: 'From intimate founder meetups and brand presentations to acoustic gigs and weekend pop-ups—our concrete floor & rooftop are ready.',
      location: 'Rooftop + Meeting Room'
    }
  ]
};
