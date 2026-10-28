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
			{ label: 'Business Consultants', href: '/about/#business-consultants' },
		],
	},
	{
		label: 'Science',
		href: '/clinical-research/',
		children: [
			{ label: 'Clinical Research', href: '/clinical-research/' },
			{ label: 'Pre-Clinical Research', href: '/pre-clinical-research/' },
			{ label: 'Patents', href: '/patents/' },
			{ label: 'FAQs', href: '/faqs/' },
		],
	},
	{ label: 'Partnering', href: '/partnering/' },
	{
		label: 'News',
		href: '/news/',
		children: [
			{ label: 'News & Publications', href: '/news/' },
			{ label: 'Blog', href: '/blog/' },
		],
	},
];

/** Shown as a button at the end of the main menu. */
export const contactLink: NavItem = { label: 'Contact Us', href: '/contact-us/' };

export const footerNav: { heading: string; items: NavItem[] }[] = [
	{
		heading: 'Company',
		items: [
			{ label: 'About', href: '/about/' },
			{ label: 'Partnering', href: '/partnering/' },
			{ label: 'Contact Us', href: '/contact-us/' },
		],
	},
	{
		heading: 'Science',
		items: [
			{ label: 'Clinical Research', href: '/clinical-research/' },
			{ label: 'Pre-Clinical Research', href: '/pre-clinical-research/' },
			{ label: 'Patents', href: '/patents/' },
			{ label: 'FAQs', href: '/faqs/' },
			{ label: 'Directions for Use', href: '/directions-for-use/' },
		],
	},
	{
		heading: 'News',
		items: [
			{ label: 'News & Publications', href: '/news/' },
			{ label: 'Blog', href: '/blog/' },
			{ label: 'Disclaimer', href: '/disclaimer/' },
		],
	},
];

export const contact = {
	phone: '201-572-2484',
	email: 'rprince@vascarta.com',
};
