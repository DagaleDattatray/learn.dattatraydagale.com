// Facts about each page in the form search engines read (schema.org). Only say what the page itself shows.
export const me = { '@type': 'Person', '@id': 'https://dattatraydagale.com/#person', name: 'Dattatray Dagale', url: 'https://dattatraydagale.com/' };
export const trail = (...steps) => ({ '@type': 'BreadcrumbList', itemListElement: steps.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
