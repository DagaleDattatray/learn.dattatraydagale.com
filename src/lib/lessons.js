import { getCollection } from 'astro:content';
export const getLessons = async () => (await getCollection('sql')).sort((a, b) => a.data.number - b.data.number);
