// The journey: 38 stops in travelling order, split into 9 legs. Photographers and licences are in credits.js,
// which is made by the photo script, so this file only holds the words and the places.
// The other collections are in collections.js.

// each leg starts at a stop, has its own map close-up (view, in mapdata.js), colour and pin shape
// names: labels on the map, as [words, latitude, longitude, kind]
const LEGS=[
  {from:'kcynia',name:'Setting off',when:'Poland, England, France and Cornwall',view:'setting-off',c:'#b84a22',shape:'circle',
    names:[['POLAND',51.2,19.4,'big'],['FRANCE',46.6,2.4,'big'],['ENGLAND',53.6,-1.5,'big'],['GERMANY',51.4,10.2,'land'],['North Sea',56,3.2,'sea'],['Baltic Sea',55.5,17.4,'sea'],['Atlantic Ocean',46.3,-6.2,'sea']]},
  {from:'milan',name:'Italy',when:'From Milan down to Sicily and Sardinia',view:'italy',c:'#23743f',shape:'square',
    names:[['ITALY',42.35,13.1,'big'],['Tyrrhenian Sea',39.9,12.4,'sea'],['Adriatic Sea',43.3,15.1,'sea'],['Ionian Sea',38.1,18.2,'sea']]},
  {from:'gran-canaria',name:'Sun and snow',when:'The Canary Islands, then the Tatra Mountains',view:'sun-snow',c:'#8a6100',shape:'diamond',
    names:[['SPAIN',40,-4,'big'],['POLAND',52.3,19.2,'big'],['FRANCE',46.8,2.3,'land'],['ALGERIA',29.5,3,'land'],['Atlantic Ocean',37.5,-15.5,'sea'],['Mediterranean Sea',35.1,18.4,'sea']]},
  {from:'bangkok',name:'Thailand',when:'Bangkok and six days of islands',view:'thailand',c:'#7a3fc4',shape:'hex',
    names:[['THAILAND',14.2,102.2,'big'],['MYANMAR',13.6,98.3,'land'],['CAMBODIA',12.6,104.2,'land'],['Andaman Sea',10.2,96.9,'sea'],['Gulf of Thailand',10.6,101.6,'sea']]},
  {from:'iceland',name:'Iceland',when:'A winter trip to the far north',view:'iceland',c:'#4d5a66',shape:'shield',
    names:[['ICELAND',65.05,-18.4,'big'],['Atlantic Ocean',63.15,-16.6,'sea'],['Greenland Sea',66.75,-20.5,'sea']]},
  {from:'hurghada',name:'Red Sea to the Maldives',when:'Egypt, Portugal, Wales and the Indian Ocean',view:'egypt',c:'#a82f63',shape:'triangle',
    names:[['EGYPT',27.6,28.6,'big'],['PORTUGAL',41.6,-12.4,'land'],['INDIA',22,78.5,'land'],['SAUDI ARABIA',23.6,45.5,'land'],['Arabian Sea',13.5,63.5,'sea'],['Atlantic Ocean',31.5,-13.6,'sea']]},
  {from:'ubud',name:'Bali',when:'Rice terraces, beaches and a volcano',view:'bali',c:'#1b7390',shape:'star',
    names:[['BALI',-8.37,115.08,'big'],['Bali Sea',-8.02,115.05,'sea'],['Indian Ocean',-8.98,114.85,'sea'],['Lombok Strait',-8.5,115.79,'sea']]},
  {from:'lombok',name:'Dragon islands',when:'East to Komodo, then back to Bali',view:'dragons',c:'#b3261e',shape:'plus',
    names:[['BALI',-8.36,115.1,'land'],['SUMBAWA',-8.72,117.6,'big'],['SUMBA',-9.68,120.05,'big'],['Flores Sea',-7.35,118.4,'sea'],['Indian Ocean',-10,117,'sea']]},
  {from:'fuerteventura',name:'One last island',when:'Back to the Canaries',view:'last',c:'#3f55b5',shape:'heart',
    names:[['TENERIFE',28.78,-16.75,'land'],['GRAN CANARIA',27.62,-15.6,'land'],['LANZAROTE',29.32,-13.5,'land'],['AFRICA',27.75,-12.95,'land'],['Atlantic Ocean',29.4,-16.3,'sea']]}];
// labels on the map of the whole journey
const ALLNAMES=[['Atlantic Ocean',-9,-8,'sea'],['Indian Ocean',-10,78,'sea'],['Arabian Sea',13,63,'sea'],['EUROPE',56,38,'land'],['AFRICA',12,20,'land'],['ASIA',42,90,'land']];

// id: also the photo's file name. short: the name on the map. at: [latitude, longitude] of the picture
const STOPS=[
  {id:'kcynia',name:'Kcynia',short:'Kcynia',at:[52.99,17.49],place:"St Michael's Church, Kcynia",country:'Poland',about:'Where the journey begins',facts:[
    "Kcynia has been a town since 1262, when Duke Bolesław the Pious gave it town rights.",
    "Jan Czochralski was born here in 1885. In 1916 he dipped his pen in molten tin instead of ink, and discovered how to grow perfect crystals.",
    "His method is still used to make the silicon inside computers and phones, so part of every smartphone starts with a boy from Kcynia."]},
  {id:'milton-keynes',name:'Milton Keynes',short:'Milton Keynes',at:[52.06,-0.725],place:'Milton Keynes',country:'England',about:'A new city planted with millions of trees',facts:[
    "Milton Keynes was planned from scratch in 1967 as a \"forest city\", and millions of trees were planted.",
    "The Peace Pagoda beside Willen Lake was finished in 1980. It was the first of its kind in the western world.",
    "The famous Concrete Cows were made in 1978 by the artist Liz Leyh."]},
  {id:'paris',name:'Paris',short:'Paris',at:[48.858,2.294],place:'Paris',country:'France',about:'The Iron Lady and the Seine',facts:[
    "The Eiffel Tower was built for the World's Fair of 1889. The French call it La dame de fer, the Iron Lady.",
    "It was the tallest structure in the world for 41 years, until the Chrysler Building went up in New York in 1930.",
    "On a hot day the sunny side expands, and the top can lean up to 18 centimetres away from the sun."]},
  {id:'cornwall',name:'Cornwall',short:'Cornwall',at:[49.975,-5.231],place:'Kynance Cove, Cornwall',country:'England',about:'Wild waves at Kynance Cove',facts:[
    "The rocks here are serpentine, a green and red stone that people on the Lizard still carve into ornaments.",
    "Kynance became popular in early Victorian times. Queen Victoria and Prince Albert were among the visitors.",
    "One of the islands in the cove is called Asparagus Island, after the rare wild asparagus found there."]},

  {id:'milan',name:'Milan',short:'Milan',at:[45.464,9.192],place:'Milan',country:'Italy',about:'The marble cathedral that took six centuries',facts:[
    "Milan Cathedral was begun in 1386, and its last door was not finished until 1965.",
    "It is the largest church in Italy. St Peter's is bigger, but that stands in Vatican City, a country of its own.",
    "In the shopping arcade next door, people spin on one heel on a mosaic bull for luck. They have worn a hole in it."]},
  {id:'pisa',name:'Pisa',short:'Pisa',at:[43.723,10.396],place:'Pisa',country:'Italy',about:'The tower that never stood up straight',facts:[
    "The tower began to lean while it was still being built, because the ground was too soft on one side.",
    "It took 199 years to finish, in three stages.",
    "It closed in 1990 for safety. By 2001 engineers had eased the lean from 5.5 degrees to just under 4."]},
  {id:'florence',name:'Florence',short:'Florence',at:[43.773,11.256],place:'Florence',country:'Italy',about:'The Ponte Vecchio at sunset',facts:[
    "The cathedral's dome was finished in 1436, and it is still the largest masonry dome ever built.",
    "Only goldsmiths and jewellers have been allowed on the Ponte Vecchio since the 1500s. Before that it was full of butchers.",
    "In 1944 it was the only bridge in Florence that the retreating German army did not blow up."]},
  {id:'etna',name:'Mount Etna',short:'Etna',at:[37.751,14.993],place:'Mount Etna, Sicily',country:'Italy',about:'Smoking above the rooftops of Catania',facts:[
    "Etna is one of the most active volcanoes in the world, and one of the tallest in Europe at about 3,400 metres.",
    "The Greeks said the monster Typhon was trapped underneath, and that the god Hephaestus had his forge there.",
    "Its height keeps changing, because each eruption builds the top up or knocks some of it down."]},
  {id:'taormina',name:'Taormina',short:'Taormina',at:[37.852,15.292],place:'Taormina, Sicily',country:'Italy',about:'Isola Bella and the Ionian Sea',facts:[
    "The theatre was begun by the Greeks in the third century BC and rebuilt by the Romans. It still hosts concerts and opera.",
    "The little island below the town is Isola Bella, \"beautiful island\", joined to the beach by a narrow path.",
    "Florence Trevelyan bought the island in 1890, built a house there and planted it with exotic plants. Now it's a nature reserve."]},
  {id:'san-vito',name:'San Vito Lo Capo',short:'San Vito Lo Capo',at:[38.174,12.736],place:'San Vito Lo Capo, Sicily',country:'Italy',about:'White sand under Monte Monaco',facts:[
    "Every September since 1998 the town has held the Cous Cous Fest, where cooks from many countries compete.",
    "The church in the middle of town looks like a fort because it was built as one, around a shrine to St Vitus.",
    "Just down the coast is Zingaro, Sicily's first nature reserve. People marched in 1980 to stop a road being built through it."]},
  {id:'san-teodoro',name:'San Teodoro',short:'San Teodoro',at:[40.79,9.67],place:'San Teodoro, Sardinia',country:'Italy',about:'Clear shallow water on Sardinia\'s east coast',facts:[
    "La Cinta beach runs for several kilometres, with the sea on one side and a lagoon on the other.",
    "Pink flamingos feed in the lagoon behind the sand.",
    "The big rock island offshore is Tavolara. One family has called itself its royal family since 1836, in one of the smallest \"kingdoms\" in the world."]},

  {id:'gran-canaria',name:'Gran Canaria',short:'Gran Canaria',at:[27.738,-15.586],place:'Gran Canaria, Canary Islands',country:'Spain',about:'A tiny continent of its own',facts:[
    "People call Gran Canaria a miniature continent, because it packs in deserts, green ravines, mountains and beaches.",
    "The Maspalomas dunes are made of sand the wind blew in from the sea bed, when it lay dry in the last ice age.",
    "Christopher Columbus stopped here in 1492 on his first voyage to the Americas."]},
  {id:'zakopane',name:'Zakopane',short:'Zakopane',at:[49.25,19.934],place:'Zakopane, Tatra Mountains',country:'Poland',about:'Dusk in the Tatra Mountains',facts:[
    "Zakopane is known as the winter capital of Poland, and it's the home of the Górale, the highland people.",
    "Legend says knights are asleep inside Giewont, the mountain above the town, and will wake when Poland is in danger.",
    "Nearby Morskie Oko, \"eye of the sea\", is the largest lake in the Tatras. People once believed a secret passage joined it to the sea."]},

  {id:'bangkok',name:'Bangkok',short:'Bangkok',at:[13.744,100.489],place:'Bangkok',country:'Thailand',about:'Nightfall at the Temple of Dawn',facts:[
    "Bangkok's full ceremonial name is 168 letters long, the longest place name in the world. Thais just say Krung Thep.",
    "Wat Arun, the Temple of Dawn, is named after Aruna, who drives the chariot of the sun.",
    "Its towers are covered in broken porcelain that came from China as ballast, the weight that kept trading ships steady."]},
  {id:'phuket',name:'Phuket',short:'Phuket',at:[7.76,98.305],place:'Phuket',country:'Thailand',about:"Thailand's largest island",facts:[
    "Phuket is Thailand's largest island, joined to the mainland by a bridge at its northern tip.",
    "It grew rich on tin and rubber long before the beaches made it famous.",
    "The Big Buddha on its hilltop is 45 metres tall and covered in white marble from Burma."]},
  {id:'yao-yai',name:'Ko Yao Yai',short:'Yao Yai',at:[8.0,98.59],place:'Ko Yao Yai, Phang Nga Bay',country:'Thailand',about:'The quiet big long island',facts:[
    "Yao Yai means \"big long\". Its neighbour Yao Noi is \"small long\".",
    "It lies in Phang Nga Bay, about halfway between Phuket and Krabi, and you can only get there by boat.",
    "Most people here live from fishing and rubber trees, and hornbills nest in the forest."]},
  {id:'phi-phi',name:'Phi Phi Islands',short:'Phi Phi',at:[7.678,98.766],place:'Ko Phi Phi',country:'Thailand',about:'Limestone cliffs and green water',facts:[
    "Maya Bay became world famous after the film The Beach was shot there. It came out in 2000.",
    "So many visitors came that the bay was closed from 2018 to 2022 so that nature could recover.",
    "It worked: within months, blacktip reef sharks were swimming close to the beach again."]},
  {id:'samui',name:'Koh Samui',short:'Samui',at:[9.53,100.05],place:'Ko Samui',country:'Thailand',about:'Looking out over the Ang Thong islands',facts:[
    "Samui is Thailand's second largest island, after Phuket.",
    "There were no roads until the early 1970s. Crossing the island could mean a whole day's walk through the jungle.",
    "Before the tourists came, the island lived on growing cotton and coconuts."]},
  {id:'tao',name:'Koh Tao',short:'Tao',at:[10.1,99.838],place:'Ko Tao',country:'Thailand',about:'The clear water of Mango Bay',facts:[
    "Ko Tao means turtle island. Green and hawksbill turtles still come here to breed.",
    "From 1933 to 1947 it was a prison island for political prisoners, until all of them were pardoned.",
    "Now it's one of the most popular places in the world to learn to scuba dive."]},

  {id:'iceland',name:'Iceland',short:'Iceland',at:[64.256,-21.128],place:'Thingvellir',country:'Iceland',about:'The Öxarárfoss waterfall at Thingvellir',facts:[
    "Iceland's parliament first met out in the open at Thingvellir in the year 930. It's the oldest parliament in the world.",
    "The valley is a rift between two of the plates that make up the Earth's crust. America and Europe drift about 2 centimetres further apart here every year.",
    "Divers swim down the gap at Silfra, in water that has spent 30 to 100 years trickling through lava rock. That's why it's so clear."]},

  {id:'hurghada',name:'Hurghada',short:'Hurghada',at:[26.99,33.9],place:'Makadi Bay, near Hurghada',country:'Egypt',about:'Bright fish over a Red Sea reef',facts:[
    "Hurghada began as a small fishing village in the early 1900s. Now it stretches nearly 40 kilometres along the coast.",
    "More than 1,200 kinds of fish live in the Red Sea, and about one in ten is found nowhere else on Earth.",
    "The Red Sea is one of the saltiest seas in the world, because hardly any rivers run into it."]},
  {id:'kings',name:'Valley of the Kings',short:'Valley of the Kings',at:[25.74,32.602],place:'Valley of the Kings, Luxor',country:'Egypt',about:'The painted tomb of Ramesses VI',facts:[
    "For nearly 500 years the pharaohs were buried here, in tombs cut deep into the rock. More than 60 have been found.",
    "The mountain above the valley is shaped like a pyramid, which may be why they chose this place.",
    "In November 1922 a single step in the sand led Howard Carter's team to the tomb of Tutankhamun."]},
  {id:'albufeira',name:'Albufeira',short:'Albufeira',at:[37.087,-8.253],place:'Praia do Peneco, Albufeira',country:'Portugal',about:'The white town above Peneco beach',facts:[
    "The name comes from an Arabic word for a lagoon. The Moors held the town until 1249, longer than almost anywhere else in Portugal.",
    "In 1755 a great earthquake sent waves about 10 metres high into the town. Only 27 houses were left standing, and even those were in ruins.",
    "Peneco beach is also called Tunnel Beach, after the 20-metre tunnel through the cliff that joins it to the town."]},
  {id:'snowdon',name:'Mount Snowdon',short:'Snowdon',at:[53.0685,-4.0763],place:'Snowdon (Yr Wyddfa), Eryri',country:'Wales',about:'Crib Goch and the lakes, from near the top',facts:[
    "Snowdon is 1,085 metres high, the highest mountain in Wales. Its Welsh name, Yr Wyddfa, means a burial mound.",
    "In legend it's the grave of Rhita Gawr, a giant with a cloak made of kings' beards. King Arthur killed him when he came for Arthur's beard.",
    "The team that first climbed Everest, in 1953, trained here the winter before. Their base was the Pen-y-Gwryd hotel, just below the mountain."]},
  {id:'maldives',name:'The Maldives',short:'Maldives',at:[4.18,73.51],place:'The Maldives',country:'Maldives',about:'Nearly 1,200 islands, all of them tiny',facts:[
    "The Maldives is the lowest country in the world. Its highest natural point is only 2.4 metres above the sea.",
    "It has 1,192 coral islands, in 26 rings called atolls.",
    "The word atoll comes from Dhivehi, the language of the Maldives."]},

  {id:'ari',name:'Ari Atoll',short:'Ari Atoll',at:[3.55,72.9],place:'Vakarufalhi, South Ari Atoll',country:'Maldives',about:'A little island in its own lagoon',facts:[
    "An atoll is a ring of coral reef around a lagoon, with small coral islands along the rim.",
    "Ari Atoll is one of the biggest atolls in the Maldives, about half an hour west of the capital, Malé, by seaplane.",
    "Divers often meet whale sharks, the biggest fish in the sea, near Maamigili in South Ari Atoll. One is on the Maldives' 1,000 rufiyaa banknote."]},
  {id:'dhoni',name:'A dhoni at sea',short:'Dhoni',at:[3.47,72.87],place:'A dhoni in the Maldives',country:'Maldives',about:'A dhoni under sail',facts:[
    "Fishing is the Maldives' second biggest industry, and tuna is the most important catch, above all skipjack.",
    "Most tuna here is still caught with a pole and line, a traditional way of fishing that helps keep the tuna stocks healthy.",
    "The fishermen set out in their dhoni boats at the start of the day, and first catch small live fish to use as bait."]},
  {id:'sharks',name:'Reef sharks',short:'Sharks',at:[3.48,72.79],place:'Huvahendhoo, South Ari Atoll',country:'Maldives',about:'Reef sharks in the shallows after dark',facts:[
    "In March 2010 the Maldives made its waters a shark sanctuary, the second country to do so after Palau. Fishing boats may not go after sharks.",
    "One of the commonest sharks on these reefs is the blacktip reef shark, named after the black tips on its fins. It likes shallow water.",
    "Its pups roam in groups over the sandy shallows at high tide. They are shy, and seldom a danger to people."]},
  {id:'ubud',name:'Ubud',short:'Ubud',at:[-8.432,115.279],place:'Tegallalang, near Ubud, Bali',country:'Indonesia',about:'The rice terraces at Tegallalang',facts:[
    "Ubud gets its name from ubad, the Balinese word for medicine, because healing herbs grew here.",
    "Bali's farmers have shared water for their rice terraces since the 9th century, through a system called subak.",
    "Water temples are at the heart of it, and it became a UNESCO World Heritage Site in 2012."]},
  {id:'melasti',name:'Melasti Beach',short:'Melasti',at:[-8.848,115.161],place:'Melasti Beach, Ungasan, Bali',country:'Indonesia',about:'White sand below the limestone cliffs',facts:[
    "The beach is named after melasti, a Hindu ceremony held by the sea in the days before the Balinese New Year. It still takes place here.",
    "Sacred objects are carried down from the temples to be cleaned and blessed, and people leave the bad things of the past behind in the ocean.",
    "Then comes Nyepi, the Day of Silence. For 24 hours everyone stays indoors with the lights low, and even Bali's airport closes."]},
  {id:'batur',name:'Mount Batur',short:'Batur',at:[-8.242,115.375],place:'Mount Batur, Bali',country:'Indonesia',about:'A dog above the clouds',facts:[
    "Batur stands in the crater of a much bigger, older volcano, next to a lake that fills part of it.",
    "In 1926 lava buried the village below. The people moved up to the crater's rim and rebuilt their temple there.",
    "Many visitors climb it in the dark to watch the sun come up from the top."]},
  {id:'nusa-dua',name:'Nusa Dua',short:'Nusa Dua',at:[-8.797,115.237],place:'Nusa Dua, Bali',country:'Indonesia',about:'Sunrise on the beach',facts:[
    "Nusa Dua means two islands, after the two small islets just off the beach.",
    "The resort was planned and built in the 1970s.",
    "At Water Blow, waves squeeze into a gap in the cliff and burst up to 30 metres into the air."]},
  {id:'penida',name:'Nusa Penida',short:'Nusa Penida',at:[-8.751,115.474],place:'Nusa Penida',country:'Indonesia',about:'The cliff shaped like a T-Rex',facts:[
    "Visitors say the cliff at Kelingking looks like a T-Rex. Its Indonesian name means little finger.",
    "The island is a refuge for the Bali starling, a snow-white bird. In 2005 fewer than ten were left in the wild.",
    "Manta rays glide along the south coast, where small fish nibble them clean."]},

  {id:'lombok',name:'Lombok',short:'Lombok',at:[-8.41,116.46],place:'Mount Rinjani, Lombok',country:'Indonesia',about:'The lake inside Rinjani',facts:[
    "The island's great volcano, Rinjani, is 3,726 metres high, the second highest in Indonesia, with a deep lake inside its crater.",
    "In 1257 its neighbour Samalas blew apart in one of the biggest eruptions of the last 10,000 years.",
    "The sea between Bali and Lombok is part of the Wallace Line, where Asia's animals give way to Australia's."]},
  {id:'labuan-bajo',name:'Labuan Bajo',short:'Labuan Bajo',at:[-8.49,119.877],place:'Labuan Bajo, Flores',country:'Indonesia',about:'Harbour of the sea people',facts:[
    "The name means harbour of the Bajo, a people who traditionally lived at sea.",
    "It was a small fishing village. Now it's the gateway to the Komodo dragons.",
    "In 2003 scientists on this island found the bones of a tiny ancient human only about 1.1 metres tall, nicknamed the hobbit."]},
  {id:'komodo',name:'Komodo Island',short:'Komodo',at:[-8.55,119.45],place:'Komodo National Park',country:'Indonesia',about:'Here be dragons',facts:[
    "Komodo dragons are the largest lizards in the world. They can grow to 3 metres long, and their bite is venomous.",
    "The stories brought back by a 1926 expedition to the island helped inspire the film King Kong.",
    "Some beaches here are pink: tiny red sea creatures from the reef mix with the white sand."]},
  {id:'jimbaran',name:'Jimbaran',short:'Jimbaran',at:[-8.777,115.163],place:'Jimbaran, Bali',country:'Indonesia',about:'Dinner on the sand at sunset',facts:[
    "Jimbaran is a fishing village famous for seafood grilled over the fire and eaten at tables on the beach.",
    "It sits on the narrow neck of land that joins the Bukit peninsula to the rest of Bali.",
    "On the hill above stands Garuda Wisnu Kencana, 121 metres high, the tallest statue in Indonesia. It was finished in 2018."]},

  {id:'fuerteventura',name:'Fuerteventura',short:'Fuerteventura',at:[28.1,-14.39],place:'Cofete beach, Fuerteventura',country:'Spain',about:'The wild beach at Cofete',facts:[
    "Fuerteventura is the oldest of the Canary Islands. It rose out of the sea about 20 million years ago.",
    "Africa is less than 100 kilometres away, closer than mainland Spain.",
    "The whole island has been a UNESCO biosphere reserve since 2009."]}
];
Art.addPhotos('world',STOPS);
// the picture on the home screen before the first stop is finished
const COVER='penida';
