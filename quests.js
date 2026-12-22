// Coordinates come from OpenStreetMap. radius = metres within which a visit counts.
export const TYPES = {
  food:    { label: 'Food',    color: '#a1431f', icon: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M9 7c-1-1 1-2 0-4M14 7c-1-1 1-2 0-4"/>' },
  history: { label: 'History', color: '#5b3a22', icon: '<path d="M4 20h16M5 9h14L12 4 5 9ZM7 9v11M12 9v11M17 9v11"/>' },
  nature:  { label: 'Nature',  color: '#48602f', icon: '<path d="M12 21v-9M12 15c-6 0-8-4-8-9 5 0 8 3 8 9ZM12 12c0-5 3-7 8-7 0 5-3 7-8 7Z"/>' },
  sacred:  { label: 'Sacred',  color: '#8a6412', icon: '<path d="M5 20h14M7 20v-6h10v6M8 14l1.5-5h5L16 14M12 9V4M12 4l3 1.5L12 7"/>' },
  art:     { label: 'Art',     color: '#2f5a66', icon: '<path d="M20 4 10 14M10 14c-3-1-5 1-5 3s-1 2-2 2c2 2 8 2 8-2 0-1 0-2-1-3Z"/>' },
  books:   { label: 'Books',   color: '#5c3550', icon: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2ZM12 6v14"/>' },
};

export const AREAS = {
  basavanagudi: { name: 'Basavanagudi', short: 'Basavanagudi', at: [77.5735, 12.9475], label: [77.576, 12.9595], anchor: 'bottom', ring: [[77.558,12.938],[77.578,12.936],[77.594,12.941],[77.5945,12.953],[77.588,12.959],[77.565,12.958],[77.558,12.951]] },
  cubbon: { name: 'Cubbon & Church Street', short: 'Cubbon', at: [77.6005, 12.9765], label: [77.598, 12.9855], anchor: 'bottom', ring: [[77.584,12.970],[77.600,12.967],[77.617,12.967],[77.6165,12.9775],[77.606,12.9825],[77.594,12.985],[77.584,12.983]] },
  indiranagar: { name: 'Indiranagar & Halasuru', short: 'Indiranagar', at: [77.6345, 12.9745], label: [77.635, 12.957], anchor: 'top', ring: [[77.6185,12.968],[77.629,12.958],[77.642,12.958],[77.651,12.968],[77.651,12.984],[77.638,12.987],[77.624,12.990],[77.6175,12.986]] },
  hsr: { name: 'HSR Layout & Agara', short: 'HSR Layout', at: [77.6435, 12.9125], label: [77.639, 12.891], anchor: 'top', ring: [[77.627,12.906],[77.629,12.924],[77.642,12.930],[77.657,12.930],[77.660,12.912],[77.655,12.893],[77.641,12.892]] },
};

const q = (id, area, type, lat, lng, title, place, story, radius = 80, clue) =>
  ({ id, area, type, lat, lng, title, place, story, radius, clue });

export const QUESTS = [
  q('bull','basavanagudi','sacred',12.94176,77.56873,'The Bull That Ate the Harvest','Bull Temple','Farmers here once cursed a bull that raided their groundnut fields. The story says it turned to stone, and kept growing. Go and stand before the giant Nandi, carved from a single rock.'),
  q('bugle','basavanagudi','nature',12.94214,77.56925,'Where the Bugle Sounded','Bugle Rock Park','Climb a hump of rock older than nearly everything alive. Sentries are said to have blown a bugle from the top to warn the town. Listen for the bats instead.',130),
  q('vidyarthi','basavanagudi','food',12.94501,77.57147,'The Dosa of 1943','Vidyarthi Bhavan','Crisp, thick, and heavy with butter. Waiters carry a leaning tower of plates up one arm. Wait your turn, share a table, and order the masala dosa.'),
  q('gandhi','basavanagudi','food',12.94540,77.57128,'Jasmine by the Arm’s Length','Gandhi Bazaar','Flower sellers measure strings of jasmine by the forearm. Walk the market early, when the baskets are still full, and leave with something that smells good.',150),
  q('brahmins','basavanagudi','food',12.95394,77.56881,'Four Things on the Menu','Brahmin’s Coffee Bar','No tables and hardly any menu. Stand on the pavement with idli, vada and a cup of coffee, and go back for more chutney. Everyone does.'),
  q('mtr','basavanagudi','food',12.95517,77.58552,'Birthplace of the Rava Idli','Mavalli Tiffin Rooms','When rice ran short during the war, this kitchen is said to have turned to semolina. The rava idli was the result. Taste it where the tale began.'),
  q('vvpuram','basavanagudi','food',12.95134,77.57742,'The Street That Wakes at Dusk','VV Puram Food Street','Come hungry and come after sunset. Start at one end and work to the other. In winter, look for anything made with avarekalu beans.',130),
  q('krishnarao','basavanagudi','nature',12.94214,77.57534,'An Hour Under the Rain Trees','M.N. Krishna Rao Park','Old Basavanagudi takes its walks here. Find a bench, put the phone away once this quest is done, and see who comes past.',180),
  q('glasshouse','basavanagudi','nature',12.94980,77.58656,'The Palace of Glass','Lalbagh Glass House','A great iron-and-glass hall from 1889, with London’s Crystal Palace as its inspiration. Twice a year it fills with flowers. The rest of the time, the light is the show.',120),
  q('lalbaghrock','basavanagudi','history',12.94860,77.58940,'The Watchtower on Ancient Stone','Kempegowda Tower, Lalbagh','The rock underfoot is around three billion years old. The little tower on top is one of four tied to Kempegowda’s city. Climb up near sunset and see how far past it Bengaluru has grown.',120),
  q('kempambudhi','basavanagudi','history',12.94795,77.56340,'The Forgotten Corner Tower','Kempegowda Tower, Kempambudhi','Most people only know the tower at Lalbagh. This one stands quietly near Kempambudhi lake, marking another edge of the old town.',100,'Four towers marked the edges of the old city. One keeps watch near a lake, west of the Bull Temple.'),

  q('bandstand','cubbon','history',12.97671,77.59390,'The Last Waltz at the Bandstand','Cubbon Park Bandstand','Regimental bands once played here for the evening crowd. Stand in the middle and hum something. The acoustics are yours.',100),
  q('library','cubbon','books',12.97435,77.59057,'The Red House of Books','State Central Library','A crimson hall at the edge of Cubbon Park, built in memory of the Dewan Seshadri Iyer. Walk around it once and find the rose beds.',100),
  q('attara','cubbon','history',12.97805,77.59254,'Eighteen Offices in Red','Attara Kacheri','Its name means “eighteen offices”. Now the High Court of Karnataka, it is best admired from the park side. It is a working court, so stay outside the gates.',150),
  q('vidhana','cubbon','history',12.97972,77.59064,'Words Above the Door','Vidhana Soudha','Look up from the road and find the line carved over the entrance: “Government’s Work is God’s Work.” View it from the pavement across the street.',200),
  q('victoria','cubbon','history',12.97686,77.59879,'Where Two Cities Met','Queen Victoria Statue','Bengaluru used to be two places: the old town and the Cantonment. This statue has stood near the line between them since 1906. Stand here and pick a side.'),
  q('blossom','cubbon','books',12.97482,77.60522,'Lost in the Stacks','Blossom Book House','Floors of new and second-hand books, stacked to the ceiling. Your quest is to leave with only one.'),
  q('select','cubbon','books',12.97353,77.60812,'The Bookseller’s Lane','Select Bookshop','A small shop off Brigade Road that has been trading in old and rare books since the 1940s. Ask a question. The answer will be longer than you expect.',70,'Off the loudest shopping street in town, an old shop deals in rare pages.'),
  q('koshys','cubbon','food',12.97563,77.60148,'A Table at Koshy’s','Koshy’s, St. Mark’s Road','Writers, lawyers and layabouts have argued here for decades. Order coffee, take your time, and eavesdrop politely.'),
  q('coffeehouse','cubbon','food',12.97454,77.60525,'Coffee, Served in a Turban','Indian Coffee House, Church Street','Plain tables, old posters and waiters in white uniforms. It is run by a workers’ co-operative. Have the filter coffee and a plate of cutlets.'),
  q('map','cubbon','art',12.97453,77.59685,'A Map to the Museum','Museum of Art & Photography','Known as MAP, which feels right for this quest. Look for film posters, textiles and photographs from across India. Check opening hours before you ride out.'),
  q('papermoney','cubbon','history',12.97134,77.61411,'The Vault of Paper Gold','Rezwan Razack Museum of Indian Paper Money','A whole museum of banknotes, from the first presidency notes onwards. Find the strangest one. Check opening hours first.',90,'Near the end of Brigade Road, a fortune hangs on the walls, and none of it can be spent.'),

  q('someshwara','indiranagar','sacred',12.97561,77.62390,'The Oldest Stones in Halasuru','Halasuru Someshwara Temple','One of the oldest temples in the city, with roots in Chola times and later work from the Vijayanagara age. Look closely at the carved pillars.'),
  q('ulsoor','indiranagar','nature',12.98540,77.62218,'The Lake of Small Islands','Ulsoor Lake','A lake older than the Cantonment that grew up around it. Walk the edge in the early morning and count the islands.',250),
  q('ulsoortower','indiranagar','history',12.97979,77.62111,'The Tower by the Water','Kempegowda Tower, Halasuru','Another of the four towers, close to the lake and easy to miss. If you have found the one at Lalbagh, this is its sibling.',100,'A small stone sentinel stands close to the lake of islands. Most people walk right past.'),
  q('trinity','indiranagar','history',12.97213,77.62066,'The Garrison Church','Holy Trinity Church','A tall white church at the end of M.G. Road, built for British soldiers in the middle of the 1800s. Read the memorial tablets if the doors are open.'),
  q('toit','indiranagar','food',12.97941,77.64063,'The Brewer’s Bounty','Toit','One of the places that made this a brewery town. Take the wood-fired pizza if you are not drinking, and a cab home if you are.'),
  q('cornerhouse','indiranagar','food',12.97011,77.63734,'Death by Chocolate','Corner House','A sundae with a dangerous name and a loyal following. Finish it alone and you have earned the stamp twice over.'),
  q('attagalatta','indiranagar','books',12.98010,77.63937,'Words Spoken Aloud','Atta Galatta','A bookshop with shelves of Indian-language writing and a habit of hosting readings. See what is on this week.'),
  q('rameshwaram','indiranagar','food',12.98180,77.64097,'The Ghee Rush','The Rameshwaram Cafe','Loud, quick and shining with ghee. Order at the counter, find a ledge, and eat standing like everyone else.'),
  q('defence','indiranagar','nature',12.97626,77.64450,'The Quiet Behind 100 Feet Road','Defence Colony Park','One street back from the traffic, the trees take over. Do a slow lap and find the best shaded bench.',130),
  q('bic','indiranagar','art',12.96685,77.63529,'An Evening of Ideas','Bangalore International Centre','Talks, films, music and exhibitions, many of them free. Turn up for something you know nothing about.'),
  q('chokkanatha','indiranagar','sacred',12.96241,77.63506,'Tamil Letters in Domlur','Chokkanathaswamy Temple','A Chola-era temple hidden among the houses of Domlur. Old Tamil inscriptions are cut into its stones. Find one.',90,'Somewhere among the houses of Domlur, stones speak in thousand-year-old letters.'),

  q('agaralake','hsr','nature',12.92027,77.64086,'The Lake Before the Layout','Agara Lake','Residents trace this lake back more than a thousand years. HSR Layout came much later. Walk the loop early and watch for pelicans and herons.',350),
  q('agarahanuman','hsr','sacred',12.92373,77.64973,'The Giant of Agara','Hanuman Temple, Agara','A towering Hanuman rises over the old village of Agara, with a cluster of temples at his feet. Walk between them and see how many you can count.',120),
  q('agarasomeshwara','hsr','sacred',12.92494,77.64859,'Older Than the Ring Road','Someshwara Swamy Temple, Agara','Local tradition dates this Shiva temple to Chola times. The village around it was here long before the flyovers. Step in quietly.',90,'In the old village beside the lake, behind the giant, a quieter temple claims a much longer memory.'),
  q('kalika','hsr','nature',12.91542,77.63916,'The School of Good Rot','Swachagraha Kalika Kendra','A small park that teaches composting, with working models to walk around. There has been talk of moving it, so go and see whether it is still here.',90),
  q('inkoak','hsr','books',12.91405,77.64227,'Ink, Oak and a Slice','Ink & Oak','A bookshop opposite the Sector 4 park, sharing its space with the Paper & Pie cafe. Read the first page of three books you have never heard of.'),
  q('samarthanam','hsr','art',12.91491,77.64149,'A Seat in the Dark','Samarthanam Auditorium','Plays, music and magic shows, on a stage designed to be accessible to everyone. Check what is on this week and book a seat.'),
  q('beanlore','hsr','food',12.91236,77.64176,'The Founder’s Watering Hole','Beanlore','Half cafe, half office. Order a coffee and count the start-up pitches you overhear.'),
  q('hsrcoffeehouse','hsr','food',12.90924,77.64461,'The Old Guard in Sector 2','Indian Coffee House, HSR Layout','An old name among the new roasters. If you have finished the Church Street quest, compare the two cups.'),
  q('main27','hsr','food',12.91135,77.65200,'The 27th Main Crawl','27th Main Road','Chaat, dosas, momos and more, one stall after another. Come in the evening, share everything, and try three places before you stop.',220),
  q('somasundara','hsr','nature',12.89868,77.64807,'The Lake They Marched For','Somasundarapalya Lake','In 2012 more than 300 residents walked here to demand that this lake be saved from encroachment. Take the walk they fought for.',220,'South of the sectors lies a smaller lake that hundreds once marched to save.'),
];
