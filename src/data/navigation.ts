// Site menus. The WordPress primary menu had nine top-level items; these are
// grouped into five so visitors can see the whole site at a glance.
export type NavItem = { label: string; href: string; children?: NavItem[] };

export const primaryNav: NavItem[] = [
	{
		label: 'About',
		href: '/about/',
		children: [
			{ label: 'Our Company', href: '/about/' },
			{ label: 'Leadership Team', href: '/about/#leadership-team' },
			{ label: 'Scientific Advisors', href: '/about/#scientific-advisor' },
			{ label: 'Scientific Collaborators', href: '/about/#scientific-collaborators' },
			{ label: 'Consulting Team', href: '/about/#consulting-team' },
		],
	},
	{
		label: 'Science',
		href: '/clinical-research/',
		children: [
			{ label: 'Clinical Research', href: '/clinical-research/' },
			{ label: 'Pre-Clinical Research', href: '/pre-clinical-research/' },
			{ label: 'Clinical Trial Phases', href: '/clinical-trial-phases/' },
			{ label: 'Patents', href: '/patents/' },
			{ label: 'FAQs', href: '/faqs/' },
		],
	},
	{ label: 'Partnering', href: '/partnering/' },
	{ label: 'News', href: '/news/' },
];

/** Shown as a button at the end of the main menu. */
export const contactLink: NavItem = { label: 'Contact Us', href: '/contact-us/' };

export const footerNav: { heading: string; items: NavItem[] }[] = [
	{
		heading: 'Company',
		items: [
			{ label: 'About', href: '/about/' },
			{ label: 'Leadership Team', href: '/about/#leadership-team' },
			{ label: 'Partnering', href: '/partnering/' },
			{ label: 'News & Publications', href: '/news/' },
		],
	},
	{
		heading: 'Science',
		items: [
			{ label: 'Clinical Research', href: '/clinical-research/' },
			{ label: 'Pre-Clinical Research', href: '/pre-clinical-research/' },
			{ label: 'Patents', href: '/patents/' },
			{ label: 'FAQs', href: '/faqs/' },
			// Only linked from here, so it must stay in the footer.
			{ label: 'Directions for Use', href: '/directions-for-use/' },
		],
	},
];

export const contact = {
	phone: '201-572-2484',
	email: 'rprince@vascarta.com',
	linkedin: 'https://www.linkedin.com/company/vascarta-inc',
	address: ['4 Chatham Road, 2nd Floor', 'Summit, NJ 07901'],
};

/**
 * Menu section a page belongs to, shown as the label above its title.
 * Footer-only pages (e.g. Directions for Use) fall back to their footer group.
 */
export function sectionFor(path: string): string | undefined {
	const matches = (item: NavItem) => item.href.split('#')[0] === path;
	const top = primaryNav.find((item) => matches(item) || item.children?.some(matches));
	if (top) return top.label;
	return footerNav.find((group) => group.items.some(matches))?.heading;
}
