export interface Hobby {
	id: string;
	title: string;
	/** Completes the sentence "I like to …". */
	verb: string;
	/** Detection score, for the bounding-box design. */
	score: number;
	/** A second, less certain detection in the same box. */
	also?: { title: string; score: number };
	/** Platonic solid, following Plato's elements where he had an opinion. */
	solid: 'tetrahedron' | 'cube' | 'octahedron' | 'icosahedron' | 'dodecahedron';
	/** Trusted HTML. */
	text: string;
}

const hobbies: Hobby[] = [
	{
		id: 'reading',
		title: 'Reading',
		verb: 'read',
		score: 0.98,
		solid: 'dodecahedron',
		text: 'I read almost every day. Mostly sci-fi and fantasy novels, but also many other books. You can find an up-to-date list of everything I\'ve been reading on <a href="https://www.goodreads.com/tilpo">Goodreads</a>.'
	},
	{
		id: 'cooking',
		title: 'Cooking',
		verb: 'cook',
		score: 0.97,
		solid: 'tetrahedron',
		text: 'I\'m an enthusiastic home cook, and never too tired to make a nice meal. I don\'t stick to any particular cuisine, and I love experimenting. The recipes I like end up in <a href="https://recipes.rikvoorhaar.com">my online cookbook</a>.'
	},
	{
		id: 'music',
		title: 'Music',
		verb: 'listen to music',
		score: 0.95,
		also: { title: 'guitar', score: 0.32 },
		solid: 'octahedron',
		text: 'I\'m always on the hunt for new albums, in any genre. I keep track of the ones I like on <a href="https://rateyourmusic.com/collection/Tilpo/oo">Rate Your Music</a>, and have been logging everything I listen to on <a href="https://www.last.fm/user/Tilpo">Last.fm</a> since 2010. I also play guitar (sometimes).'
	},
	{
		id: 'coding',
		title: 'Coding',
		verb: 'code',
		score: 0.99,
		solid: 'icosahedron',
		text: 'I like to code in my free time, usually as part of a deep dive into a topic I want to learn more about. If what I learned is interesting, I usually <a href="/blog">write a blog post</a> about it.'
	},
	{
		id: 'gaming',
		title: 'Gaming',
		verb: 'play games',
		score: 0.41,
		solid: 'cube',
		text: "I have always enjoyed gaming, even though it's hard to find the time nowadays. My favorites are open-world RPGs, sandbox and survivalcraft games. I also like replaying games from my youth, and keeping up with their speedrunning communities."
	}
];

export default hobbies;
