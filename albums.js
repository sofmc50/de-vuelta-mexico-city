// Five memory books plus the shelf form the six main interface states.
// All media belongs to Sofia's trip. Paths stay relative for GitHub Pages.
export const albums = [
  {
    id: 'agua', title: 'Donde el agua\nva despacio', short: 'El agua', subtitle: 'Where the water slows down', category: 'Canals & the way home',
    color: '#596a5c', ink: '#f4eedc', cover: 'canal', height: 340, tilt: -3, sound: [0, 20.6],
    pages: [
      { type: 'photo', file: 'arrival', label: 'The way home', caption: 'Sunrise through an airplane window. Every return begins somewhere.', note: 'Before the canals, the city, or the table: the view from a plane, and the feeling of coming back.' },
      { type: 'video', file: 'canal-ducks', label: 'A slower rhythm', caption: 'Ducks drift past the yellow bow. For a moment, the city begins to slow down.', note: 'A little movement on the water. A small moment that became part of the trip.' },
      { type: 'video', file: 'canal', label: 'Reflections', caption: 'Trees become reflections. A passing boat leaves the water moving.', note: 'There is no hurry in this frame. Sometimes a place comes back as a rhythm before it comes back as an image.' }
    ]
  },
  {
    id: 'mesa', title: 'Sabores de\nMéxico', short: 'La mesa', subtitle: 'A food photo album', category: 'Food & coming together',
    color: '#ae5439', ink: '#fff1d7', cover: 'food-tostada', height: 306, tilt: 1, sound: [20.6, 34],
    pages: [
      { type: "photo", file: "food-breakfast", label: "Buenos días", caption: "Eggs, tortilla chips, beans, and a fan of avocado. A blue cup waits beside the plate.", note: "The first page starts at breakfast: a full plate, a warm drink, and a little time at the table." },
      { type: "photo", file: "table", label: "A full plate", caption: "Beef, beans, green salsa, and tortillas topped with cheese fill the plate.", note: "A meal is a small record of a place. The colours and textures are worth keeping, even after the table is cleared." },
      { type: "photo", file: "food-fruit", label: "Colour at the table", caption: "Cut fruit, yogurt, and a sprinkling of seeds beside a clay mug and a bright woven tablecloth.", note: "The table becomes part of the picture: woven colour, glazed clay, and fruit piled into a little bowl." },
      { type: "photo", file: "food-cucumber", label: "Around the plate", caption: "Thin cucumber slices form a circle around seafood, red onion, and an avocado rose.", note: "A photograph turns lunch into a composition. Rings, slices, and a tiny green rose make this page feel almost arranged for the album." },
      { type: "photo", file: "food-tostada", label: "One more layer", caption: "Seafood, avocado, and sliced onion rise above a crisp tostada, with lime waiting nearby.", note: "Some plates have their own architecture. This one stacks colour and texture until the photograph can barely hold it all." },
      { type: "photo", file: "tacos", label: "A taste of home", caption: "Tacos from the trip, kept as a still frame from the original video.", note: "An everyday scene becomes a souvenir. A photograph can hold onto a meal long after the table is cleared." },
      { type: "photo", file: "food-green-plate", label: "A different kind of green", caption: "A cloud of foam, green sauce, and chopped nuts cover a carefully arranged plate.", note: "From a colourful tabletop to white linen. The same trip makes room for many different ways of sitting down to eat." },
      { type: "photo", file: "food-dinner", label: "Across the table", caption: "Two dishes share the frame: one covered in a glossy sauce, the other pale and creamy with a topping of nuts.", note: "The edges of a meal matter too: another dish, a spoon, an empty plate. Keeping a little of the table keeps the scene together." },
      { type: "photo", file: "food-sauce", label: "Dinner, up close", caption: "A richly coloured sauce surrounds the centre of the plate, finished with sliced onion and green herbs.", note: "A closer look at dinner. The dark sauce, white plate, and small green details make their own quiet contrast." },
      { type: "photo", file: "food-pastry", label: "Something sweet", caption: "A golden pastry dusted with sugar sits on a dark plate beside sauce and red fruit.", note: "A change of pace near the end of the book. Golden pastry and a dusting of sugar make a small, sweet pause." },
      { type: "photo", file: "food-strawberries", label: "Para compartir", caption: "Strawberries and a swirl of frozen yogurt fill a blue-and-white cup, with two spoons tucked inside.", note: "Two spoons, one little cup. A simple way to close a book about food and the moments around it." }
    ]
  },
  {
    id: 'memoria', title: 'Lo que\nse queda', short: 'La memoria', subtitle: 'What stays with us', category: 'Colour & remembrance',
    color: '#694562', ink: '#f5d8ab', cover: 'ofrenda', height: 364, tilt: -1, sound: [34, 44.7],
    pages: [
      { type: 'photo', file: 'ofrenda', label: 'Remembering in colour', caption: 'Marigolds, candles, photographs, and papel picado fill the ofrenda.', note: 'Día de los Muertos brings memory into the room through colour, photographs, and objects. This album is another small way of keeping things close.' },
      { type: 'video', file: 'courtyard', label: 'A quiet pause', caption: 'Light filters through the glass roof of a garden courtyard.', note: 'A quieter page. A little light, a little green, and somewhere to pause.' },
      { type: 'video', file: 'plaza', label: 'Between places', caption: 'A fountain, a leafy plaza, and people passing through.', note: 'The in-between moments belong here as much as the destinations.' }
    ]
  },
  {
    id: 'musica', title: 'La ciudad\ntiene ritmo', short: 'La música', subtitle: 'The city has a rhythm', category: 'Music & passing moments',
    color: '#a98535', ink: '#fff7df', cover: 'marimba', height: 325, tilt: 2, sound: [44.7, 57.3],
    pages: [
      { type: 'video', file: 'marimba', label: 'A melody in passing', caption: 'Two musicians bring the wooden keys of a marimba to life.', note: 'Some memories arrive through the ears. Use “Listen to this memory” to hear the original field recording.' },
      { type: 'photo', file: 'marimba', label: 'Holding the rhythm', caption: 'A still frame keeps the musicians here after the melody passes.', note: 'A photograph holds the scene. The recording brings back its movement.' }
    ]
  },
  {
    id: 'eco', title: 'El eco\nde la ciudad', short: 'El eco', subtitle: 'The city’s echo', category: 'Lucha libre & the crowd',
    color: '#3d5367', ink: '#f0e5cb', cover: 'lucha', height: 348, tilt: 1, sound: [57.3, 65],
    pages: [
      { type: 'video', file: 'lucha', label: 'Inside the spectacle', caption: 'At lucha libre, the crowd becomes part of the performance.', note: 'The ring is only part of the picture. The voices around it make the memory louder.' },
      { type: 'photo', file: 'ring', label: 'Something to take with me', caption: 'A final glimpse of the ring. Something that stays after the trip is over.', note: 'The trip ends. The books stay on the shelf, ready to be opened again.' }
    ]
  }
];
