export interface Hobby {
	title: string;
	/** Platonic solid, following Plato's elements where he had an opinion. */
	solid: 'tetrahedron' | 'cube' | 'octahedron' | 'icosahedron' | 'dodecahedron';
	/** Trusted HTML. */
	text: string;
}

const hobbies: Hobby[] = [
	{
		title: 'Reading',
		solid: 'dodecahedron',
		text: 'I read almost every day. Mostly sci-fi and fantasy novels, but also many other books. You can find an up-to-date list of everything I\'ve been reading on <a href="https://www.goodreads.com/tilpo">Goodreads</a>.'
	},
	{
		title: 'Cooking',
		solid: 'tetrahedron',
		text: 'I\'m an enthusiastic home cook, and never too tired to make a nice meal. I don\'t stick to any particular cuisine, and I love experimenting. The recipes I like end up in <a href="https://recipes.rikvoorhaar.com">my online cookbook</a>.'
	},
	{
		title: 'Music',
		solid: 'octahedron',
		text: 'I\'m always on the hunt for new albums, in any genre. I keep track of the ones I like on <a href="https://rateyourmusic.com/collection/Tilpo/oo">Rate Your Music</a>, and have been logging everything I listen to on <a href="https://www.last.fm/user/Tilpo">Last.fm</a> since 2010. I also play guitar (sometimes).'
	},
	{
		title: 'Coding',
		solid: 'icosahedron',
		text: 'I like to code in my free time, usually as part of a deep dive into a topic I want to learn more about. If what I learned is interesting, I usually <a href="/blog">write a blog post</a> about it.'
	},
	{
		title: 'Gaming',
		solid: 'cube',
		text: "I have always enjoyed gaming, even though it's hard to find the time nowadays. My favorites are open-world RPGs, sandbox and survivalcraft games. I also like replaying games from my youth, and keeping up with their speedrunning communities."
	}
];

export default hobbies;
