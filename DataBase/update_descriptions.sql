-- Run once on a database that was created before December 22, 2026, to replace the old
-- encyclopedia-style descriptions of the sample vacations. A new database doesn't need it.
-- It only touches the sample vacations, and running it twice changes nothing more.
UPDATE vacations SET description = 'Walk the Great Wall, get lost in the old lanes of Beijing and see the Forbidden City. Twelve nights leave time for more than one city.' WHERE id = 48 AND destination = 'China';
UPDATE vacations SET description = 'White villages, blue sea and long dinners. December is quiet and cool: a week for walking and eating well, not for the beach.' WHERE id = 49 AND destination = 'Greece';
UPDATE vacations SET description = 'Hot thermal baths in the winter cold, grand old cafes and the Danube lit up at night. Small enough for a long weekend.' WHERE id = 50 AND destination = 'Budapest';
UPDATE vacations SET description = 'Nine nights of old towns, art and very good food. May is warm, and the summer crowds are not there yet.' WHERE id = 51 AND destination = 'Italy';
UPDATE vacations SET description = 'Paris before Christmas: lights along the boulevards, big museums for the cold hours and a warm bakery on every corner.' WHERE id = 52 AND destination = 'France';
UPDATE vacations SET description = 'Usually the time of the cherry blossom. Temples in Asakusa, neon in Shibuya, and eleven nights to see how they fit in one city.' WHERE id = 53 AND destination = 'Tokyo';
UPDATE vacations SET description = 'The pyramids of Giza, the temples of Luxor and mild days in the middle of winter. A full week for five thousand years of history.' WHERE id = 54 AND destination = 'Egypt';
UPDATE vacations SET description = 'Warm, dry days in December. See the city from the Burj Khalifa, bargain in the markets by the Creek and spend an evening in the desert.' WHERE id = 55 AND destination = 'Dubai';
UPDATE vacations SET description = 'Eight nights for Central Park, the museums and a walk across the Brooklyn Bridge. In June the evenings are long and warm.' WHERE id = 56 AND destination = 'New York';
UPDATE vacations SET description = 'The Colosseum, the Pantheon and a gelato on the way back. In September the worst of the summer heat is over.' WHERE id = 57 AND destination = 'Rome';
UPDATE vacations SET description = 'Copenhagen by bike, a swim in the harbour and daylight until late in the evening. A cool answer to July at home.' WHERE id = 58 AND destination = 'Denmark';
UPDATE vacations SET description = 'Four nights of free museums, markets and theatre. February is grey, so bring a raincoat and book a good show.' WHERE id = 59 AND destination = 'London';
