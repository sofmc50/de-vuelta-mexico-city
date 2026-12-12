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
    id: 'mesa', title: 'Un lugar\nen la mesa', short: 'La mesa', subtitle: 'A place at the table', category: 'Food & coming together',
    color: '#ae5439', ink: '#fff1d7', cover: 'tacos', height: 306, tilt: 1, sound: [20.6, 34],
    pages: [
      { type: 'photo', file: 'table', label: 'Coming together', caption: 'Beans, salsa, tortillas. The city is also made of moments shared around a table.', note: 'Food belongs in this archive because returning home is something you taste, too.' },
      { type: 'photo', file: 'tacos', label: 'A taste of home', caption: 'Another plate, another little piece of the trip worth keeping.', note: 'An everyday scene becomes a souvenir. A photograph can hold onto a meal long after the table is cleared.' },
      { type: 'video', file: 'plaza', label: 'Between places', caption: 'A fountain, a leafy plaza, and people passing through.', note: 'The in-between moments belong here as much as the destinations.' }
    ]
  },
  {
    id: 'memoria', title: 'Lo que\nse queda', short: 'La memoria', subtitle: 'What stays with us', category: 'Colour & remembrance',
    color: '#694562', ink: '#f5d8ab', cover: 'ofrenda', height: 364, tilt: -1, sound: [34, 44.7],
    pages: [
      { type: 'photo', file: 'ofrenda', label: 'Remembering in colour', caption: 'Marigolds, candles, photographs, and papel picado fill the ofrenda.', note: 'Día de los Muertos brings memory into the room through colour, photographs, and objects. This album is another small way of keeping things close.' },
      { type: 'video', file: 'courtyard', label: 'A quiet pause', caption: 'Light filters through the glass roof of a garden courtyard.', note: 'A quieter page. A little light, a little green, and somewhere to pause.' }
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
