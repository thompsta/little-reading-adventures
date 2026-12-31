// Original, hand-authored reading practice. Each answer is supported by its passage.
// Level labels describe the activity, not a formal grade-level or reading assessment.
export const LEVELS = [
  { id: "simple", title: "Simple sentences", description: "Short sentences and concrete questions." },
  { id: "descriptive", title: "Describing things", description: "Colors, actions, places and details." },
  { id: "longer", title: "Longer sentences", description: "Connected ideas and familiar longer words." },
  { id: "passages", title: "Short stories", description: "Two or three connected sentences." },
  { id: "meaning", title: "Reading detectives", description: "Sequence, reasons and meaning." }
];

// Passage, question, correct answer, two plausible but incorrect choices.
// The engine shuffles options; the correct choice is not fixed in the UI.
const passageRows = {
  simple: [
    ["The cat sat on a mat.", "Where did the cat sit?", "On a mat", "On a bed", "On a chair"],
    ["The dog ran to get the red ball.", "What color was the ball?", "Red", "Blue", "Green"],
    ["Mia has a big bag.", "What does Mia have?", "A bag", "A box", "A cup"],
    ["The sun is up.", "What is up?", "The sun", "The moon", "A star"],
    ["I can see a little frog.", "What can I see?", "A frog", "A fish", "A bird"],
    ["The pig is in the mud.", "Where is the pig?", "In the mud", "On a rug", "In a bed"],
    ["Ben put his hat on.", "What did Ben put on?", "A hat", "A coat", "A sock"],
    ["We went to the park.", "Where did we go?", "To the park", "To the store", "To school"],
    ["She knows where her blue cup is.", "What color is her cup?", "Blue", "Red", "Pink"],
    ["He can hop like a rabbit.", "What can he do?", "Hop", "Swim", "Fly"],
    ["Look at the black dog.", "What color is the dog?", "Black", "White", "Brown"],
    ["They play with a ball.", "What do they play with?", "A ball", "A doll", "A kite"],
    ["The fish is in the pond.", "Where is the fish?", "In the pond", "In a tree", "On a mat"],
    ["I said hello to Mom.", "Who did I say hello to?", "Mom", "Dad", "My friend"],
    ["A bug is on the log.", "What is on the log?", "A bug", "A cat", "A hat"],
    ["There is a red cup by the bed.", "Where is the cup?", "By the bed", "On the desk", "In the bag"]
  ],
  descriptive: [
    ["Mia put an apple in her lunch bag.", "What did Mia pack?", "An apple", "A banana", "A sandwich"],
    ["A little frog jumped into the pond.", "Where did the frog jump?", "Into the pond", "Into a box", "Onto a bed"],
    ["Ben put his wet boots by the door.", "Where did Ben put his boots?", "By the door", "Under the table", "On his bed"],
    ["The yellow duck swam past the boat.", "What color was the duck?", "Yellow", "Green", "Gray"],
    ["Nora wore a pink dress to the party.", "What color was the dress?", "Pink", "Purple", "Blue"],
    ["The white sheep stood near the barn.", "What stood near the barn?", "A sheep", "A horse", "A cow"],
    ["Two birds sat on a tall tree.", "How many birds were there?", "Two", "Three", "Four"],
    ["Ava picked a green leaf off the ground.", "What did Ava pick?", "A leaf", "A flower", "A rock"],
    ["Jack held a small shell in his hand.", "What did Jack hold?", "A shell", "A ball", "A stick"],
    ["The blue kite flew high in the sky.", "What flew in the sky?", "A kite", "A balloon", "A plane"],
    ["The brown dog slept on a soft rug.", "What did the dog sleep on?", "A rug", "A bed", "A chair"],
    ["The rain made the road wet.", "What made the road wet?", "The rain", "The snow", "The wind"],
    ["We ate a sweet peach after lunch.", "What did we eat?", "A peach", "An apple", "A pear"],
    ["The truck went down the long road.", "What went down the road?", "A truck", "A train", "A bike"],
    ["The little bird built a nest with sticks.", "What did the bird build?", "A nest", "A house", "A bridge"],
    ["Dad rang the bell at the front door.", "What did Dad ring?", "A bell", "A drum", "A phone"]
  ],
  longer: [
    ["We went to the park to play with our friends.", "Who did we play with?", "Our friends", "Our teachers", "Our neighbors"],
    ["When we got home, Mom made us a snack.", "What did Mom make?", "A snack", "A cake", "A hat"],
    ["June found a shiny stone along the path to school.", "What did June find?", "A stone", "A coin", "A leaf"],
    ["Max put his lunch on the table before he sat down.", "Where did Max put his lunch?", "On the table", "On the floor", "In the fridge"],
    ["My sister and I made a card for our grandma.", "Who was the card for?", "Grandma", "Our friend", "Our brother"],
    ["After dinner, we helped Dad wash the dishes.", "What did we help Dad wash?", "The dishes", "The car", "The clothes"],
    ["The children took turns going down the slide at the park.", "What did the children take turns using?", "The slide", "The swings", "The sandbox"],
    ["A small boat carried two people across the lake.", "What crossed the lake?", "A boat", "A bus", "A truck"],
    ["Tess put her new book in her bag so she could read it later.", "What did Tess put in her bag?", "A book", "A toy", "A pencil"],
    ["The rabbit hid behind the bush when the dog came near.", "Where did the rabbit hide?", "Behind the bush", "Under a rock", "Inside the barn"],
    ["Our teacher asked us to draw a picture of our favorite animal.", "What did the teacher ask us to draw?", "An animal", "A house", "A car"],
    ["We could hear the birds singing outside our window.", "What could we hear?", "Birds singing", "Bells ringing", "Dogs barking"],
    ["The children put their toys away before snack time.", "What did the children put away?", "Their toys", "Their snacks", "Their coats"],
    ["When the wind blew, the leaves fell from the tree.", "What fell from the tree?", "Leaves", "Apples", "Snow"],
    ["Rita picked a book about animals at the library.", "Where did Rita pick a book?", "At the library", "At the playground", "At the store"],
    ["My brother likes to ride his bike when the weather is warm.", "What does my brother like to ride?", "His bike", "His horse", "His scooter"]
  ],
  passages: [
    ["Sam had three books. He gave one to his sister.", "Who got a book from Sam?", "His sister", "His dad", "His friend"],
    ["Lily found a seed. She planted it in a pot.", "Where did Lily plant the seed?", "In a pot", "In a box", "In a pond"],
    ["Noah saw a hurt bird. He told his dad about it.", "Who did Noah tell?", "His dad", "His friend", "His teacher"],
    ["The class went outside. They saw a big rainbow in the sky.", "What did the class see?", "A rainbow", "A kite", "A plane"],
    ["Ella drew a picture of a dog. She gave it to her mom.", "What did Ella draw?", "A dog", "A cat", "A horse"],
    ["Finn had a blue balloon. The wind blew it away.", "What blew the balloon away?", "The wind", "The rain", "A bird"],
    ["We walked to the beach. We found shells in the sand.", "What did we find?", "Shells", "Leaves", "Berries"],
    ["Mom and I made soup. We put carrots in the pot.", "What did we put in the soup?", "Carrots", "Apples", "Grapes"],
    ["The bus stopped at school. The children got off and walked to class.", "Where did the children walk?", "To class", "To the park", "To the store"],
    ["I left my hat on the bench. My friend found it and gave it back.", "Who found my hat?", "My friend", "My dad", "My teacher"],
    ["Sasha fed her pet fish. Then she watched it swim around the tank.", "What kind of pet did Sasha have?", "A fish", "A bird", "A cat"],
    ["The sun went down. We turned on a lamp to read our book.", "What did we turn on?", "A lamp", "A radio", "A fan"],
    ["Ben made a tower with blocks. His little brother helped him.", "What did Ben make?", "A tower", "A boat", "A kite"],
    ["I saw my aunt at the store. She bought bread and milk.", "What did my aunt buy?", "Bread and milk", "Rice and eggs", "Cake and juice"],
    ["Our dog ran into the garden. He dug a hole by the fence.", "Where did the dog dig?", "By the fence", "By the door", "By the window"],
    ["The train stopped at the station. A family got on with two bags.", "How many bags did the family have?", "Two", "One", "Three"]
  ],
  meaning: [
    ["The rain stopped. Ava went outside to play.", "What happened first?", "The rain stopped", "Ava went outside", "Ava went to sleep"],
    ["Leo was cold, so he put on his red hat.", "Why did Leo put on his hat?", "He was cold", "He was hungry", "He was tired"],
    ["Maya could not reach the shelf. She asked her dad for help.", "Why did Maya ask for help?", "She could not reach", "She was tired", "She lost her hat"],
    ["I took my umbrella because dark clouds filled the sky.", "Why did I take an umbrella?", "It might rain", "It was time to sleep", "I wanted to swim"],
    ["Nina saw her friend fall. She stopped playing to help.", "Why did Nina stop playing?", "To help her friend", "To eat lunch", "To go home"],
    ["The plant was dry. Jack gave it water to help it grow.", "Why did Jack water the plant?", "It was dry", "It was too tall", "It was cold"],
    ["We brushed our teeth after we ate breakfast.", "What did we do first?", "Ate breakfast", "Brushed our teeth", "Went outside"],
    ["Dad read a story. Then he turned off the light, and I fell asleep.", "What happened last?", "I fell asleep", "Dad read a story", "Dad turned off the light"],
    ["Ella left her mittens at home. Her hands felt cold on the walk.", "Why were Ella's hands cold?", "She left her mittens", "She drank cold water", "She took off her shoes"],
    ["The puppy barked at the door. Mia let it outside.", "What did Mia do after the puppy barked?", "Let it outside", "Gave it a bath", "Read a book"],
    ["We had to wait at the corner because the light was red.", "Why did we wait?", "The light was red", "The road was wet", "We were hungry"],
    ["The box was heavy. Tom and his sister carried it together.", "Why did they carry the box together?", "It was heavy", "It was open", "It was small"],
    ["Hana wanted to make a card. She got paper, folded it, and drew a heart.", "What did Hana do before drawing?", "Folded the paper", "Gave away the card", "Wrote a letter"],
    ["Our picnic was moved inside because it started to rain.", "Why did we move inside?", "It started to rain", "It was too late", "We had no food"],
    ["Kai could not find his book. He looked under the bed and found it.", "Where did Kai find his book?", "Under the bed", "In his bag", "On the shelf"],
    ["The little frog was hot. It hopped into the cool pond.", "Why did the frog hop into the pond?", "It was hot", "It was hungry", "It was sleepy"]
  ]
};

// Word plus a short context sentence. This provides explicit contextual support,
// not a claim that a word is mastered after a single reading.
const wordRows = {
  simple: [
    ["the","The cat is here."], ["cat","The cat sat down."], ["mat","Sit on the mat."], ["dog","The dog can run."],
    ["red","I have a red hat."], ["ball","Kick the ball."], ["big","That is a big dog."], ["bag","My bag is blue."],
    ["sun","The sun is up."], ["see","I can see you."], ["little","I have a little cat."], ["frog","The frog can hop."],
    ["mud","The pig is in the mud."], ["hat","Put on your hat."], ["went","We went home."], ["park","We play at the park."],
    ["she","She is my friend."], ["blue","I like the blue cup."], ["he","He can hop."], ["look","Look at the bird."],
    ["they","They went to the park."], ["with","I play with my dog."], ["said","Mom said hello."], ["there","My book is over there."], ["where","Where is my bag?"]
  ],
  descriptive: [
    ["apple","I ate an apple."], ["lunch","It is time for lunch."], ["jumped","The frog jumped up."], ["pond","The duck is in the pond."],
    ["boots","Put on your boots."], ["door","Shut the door."], ["yellow","The duck is yellow."], ["duck","The duck can swim."],
    ["boat","We saw a boat."], ["pink","My dress is pink."], ["party","We went to a party."], ["white","The sheep is white."],
    ["sheep","The sheep has wool."], ["barn","The horse is in the barn."], ["birds","I see two birds."], ["green","The leaf is green."],
    ["leaf","I found a leaf."], ["shell","The shell is small."], ["kite","Fly the kite high."], ["high","The kite is high."],
    ["brown","The dog is brown."], ["soft","The rug is soft."], ["rain","The rain fell all day."], ["peach","The peach is sweet."], ["truck","The truck went by."]
  ],
  longer: [
    ["friends","We played with our friends."], ["home","We walked home."], ["snack","I ate a snack."], ["shiny","Look at the shiny stone."],
    ["stone","The stone is smooth."], ["school","I go to school."], ["table","Put it on the table."], ["before","Wash up before dinner."],
    ["sister","My sister can read."], ["grandma","Grandma came to see us."], ["after","We play after lunch."], ["dishes","We wash the dishes."],
    ["children","The children sat down."], ["slide","Go down the slide."], ["people","Two people were on the boat."], ["across","We walked across the bridge."],
    ["lake","We saw ducks on the lake."], ["could","I could jump very high."], ["later","We can play later."], ["behind","The cat hid behind the door."],
    ["bush","The frog hid by a bush."], ["teacher","My teacher read a story."], ["picture","I drew a picture."], ["window","Look out the window."], ["library","I got a book at the library."]
  ],
  passages: [
    ["three","I have three books."], ["books","We read the books."], ["gave","He gave me a card."], ["seed","Plant a seed in the soil."],
    ["planted","She planted a seed."], ["hurt","The bird was hurt."], ["told","I told my dad."], ["class","Our class went outside."],
    ["outside","We played outside."], ["rainbow","I saw a rainbow."], ["drew","She drew a picture."], ["balloon","The balloon went up."],
    ["wind","The wind blew."], ["away","The bird flew away."], ["beach","We went to the beach."], ["shells","The shells were white."],
    ["soup","Mom made soup."], ["carrots","I like carrots."], ["stopped","The bus stopped."], ["bench","We sat on a bench."],
    ["found","I found my hat."], ["watched","We watched the fish."], ["around","The dog ran around the yard."], ["lamp","Turn on the lamp."], ["garden","We grew food in the garden."]
  ],
  meaning: [
    ["because","I smiled because I was happy."], ["cold","My hands felt cold."], ["reach","I can reach the shelf."], ["shelf","Put the book on the shelf."],
    ["help","Can you help me?"], ["umbrella","I took my umbrella."], ["clouds","The clouds were dark."], ["filled","She filled the cup."],
    ["playing","We were playing a game."], ["dry","The plant was dry."], ["water","Give the plant water."], ["grow","Seeds grow into plants."],
    ["brushed","I brushed my teeth."], ["breakfast","We ate breakfast."], ["story","Dad read a story."], ["asleep","The cat fell asleep."],
    ["mittens","Put on your mittens."], ["hands","My hands are warm."], ["puppy","The puppy ran to me."], ["barked","The dog barked."],
    ["corner","Wait at the corner."], ["heavy","The box was heavy."], ["together","We played together."], ["folded","I folded the paper."], ["picnic","We went on a picnic."]
  ]
};

export const PASSAGES = Object.entries(passageRows).flatMap(([level,rows])=>rows.map(([text,question,answer,...distractors],index)=>({
  id: `${level}-p-${index+1}`, level, text, question, answer, distractors
})));
export const WORDS = Object.entries(wordRows).flatMap(([level,rows])=>rows.map(([word,context],index)=>({
  id: `${level}-w-${index+1}`, level, word, context
})));
