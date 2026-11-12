// Builds directions-for-use-video.en.vtt from the cue list below.
// The cues come from YouTube's automatic transcript of video XVM8uP7NwQo, with names
// and mis-hearings corrected. Upload the .vtt in YouTube Studio > Subtitles.
// Run: node captions/build-vtt.mjs
import fs from 'node:fs';

const END = '4:47';
const cues = [
	['0:00', "Hello, I'm John Herr from Town and Country Compounding Pharmacy in Ramsey, New Jersey. We're a 503A compounding pharmacy, and we're accredited, which puts"],
	['0:08', 'us in the top one percent of compounding pharmacies in the United States. We work with many manufacturers and also academic institutions in the development'],
	['0:17', "of new drugs and clinical trials. Over the last three years, I've had the privilege of working with a company, Vascarta, and they have a product,"],
	['0:25', 'Vasceptor, that has already gone through Phase 1 clinical trials. Vasceptor contains curcumin, which is classified as'],
	['0:32', 'a class one bulk active ingredient by the FDA, and because of this, we can, as a 503A compounding pharmacy, compound with'],
	['0:41', 'this product. We can do this and dispense it directly to a patient on receipt of a valid prescription from a U.S.-licensed'],
	['0:48', 'physician. The curcumin in Vasceptor contains a highly concentrated and patented form of curcumin that contains'],
	['0:55', 'three curcuminoids, each with their own therapeutic activity. Oral curcumin products, also pronounced as curcumin,'],
	['1:03', 'abound in the marketplace. There is a voluminous amount of scientific literature touting the safety and potential beneficial effects of'],
	['1:12', 'curcumin. Unfortunately, oral administration of curcumin has limited clinical efficacy because of its limited'],
	['1:19', 'absorption by the gut, rapid breakdown by the liver, and its relatively fast excretion from the body.'],
	['1:27', "These processes, among others, limit curcumin's potential as a potent therapeutic agent. Vasceptor, the"],
	['1:35', "product that I'm holding right now, is a specially formulated topical/transdermal curcuminoid-based gel that overcomes the"],
	['1:42', 'limitations in oral administration of curcumin. Results to date suggest that topically applied Vasceptor may alleviate'],
	['1:50', 'inflammation and pain for patients. Vasceptor has been tested in a 48-subject randomized, placebo-controlled,'],
	['1:57', 'double-blind clinical trial in which it was compared to a placebo. The product was well tolerated, there were no adverse'],
	['2:05', 'events, and there was evidence of transdermal delivery. Vasceptor has been extensively tested as'],
	['2:12', 'a topical/transdermal product in a series of animal efficacy models. These results are now entering the scientific'],
	['2:19', 'literature. Some of the preclinical findings at leading American research institutions showed that Vasceptor,'],
	['2:26', 'when topically applied, achieved the following results: reduced pain, reduced inflammation.'],
	['2:34', 'Efficacy may be achieved with only a small amount of Vasceptor, which is rubbed into the skin, as I will show you now.'],
	['2:42', 'I take my pen, I remove the top, I simply click the bottom. You can hear'],
	['2:49', "an audible click. There's my dose. Now I can take it, apply it to the area"],
	['2:55', 'where my pain is, and I just simply rub it in.'],
	['3:04', 'Once rubbed in, it will permeate through the skin and into the circulatory system and local tissue, where it is anticipated to have'],
	['3:12', 'beneficial effects, both locally and systemically, with respect to pain and inflammation. To avoid unwanted staining'],
	['3:20', 'of clothing or household goods, cover the Vasceptor-treated body part after application. Covering options include a'],
	['3:29', "brace, a sleeve or a wrap that you don't mind being stained. You can also use an elastic wrap, such as an Ace bandage, or a"],
	['3:37', 'suitably sized waterproof bandage or wound dressing, such as I showed, the Mepitel dressing, or simply athletic tape. To remove Vasceptor from the skin,'],
	['3:46', 'simply wash with soap and warm water. A Vasceptor patient information sheet is included with each prescription shipped'],
	['3:54', "to a patient along with the product. What's required for a patient to receive Vasceptor is a prescription from a U.S.-"],
	['4:02', 'licensed physician. We currently ship compounded products, including Vasceptor, to patients in 14'],
	['4:09', 'states, and we will be expanding to approximately 25 states as 2023 unfolds.'],
	['4:17', 'For more information about Vasceptor, its application and uses, please contact us at'],
	['4:25', '201-447-2020. You can additionally text us at that number. You can also visit our website, tccompound.com, or email us at'],
	['4:34', 'pharmacist@tccompound.com. Any one of these ways, you can get more information about the states that we ship to and additional information about Vasceptor'],
	['4:43', 'itself. Thank you.'],
];

const secs = (t) => t.split(':').reduce((a, b) => a * 60 + Number(b), 0);
const stamp = (s) => {
	const ms = Math.round(s * 1000);
	const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`;
};
// Wrap a cue into lines of at most ~42 characters (caption convention).
const wrap = (text) => {
	const lines = [''];
	for (const word of text.split(' ')) {
		const line = lines[lines.length - 1];
		if (line && (line + ' ' + word).length > 42) lines.push(word);
		else lines[lines.length - 1] = line ? `${line} ${word}` : word;
	}
	return lines;
};

let out = 'WEBVTT\n\n';
cues.forEach(([start, text], i) => {
	const from = secs(start), to = secs(cues[i + 1]?.[0] ?? END);
	// Show at most two lines at a time: split long cues evenly across their time span.
	const lines = wrap(text);
	const parts = Math.ceil(lines.length / 2);
	for (let p = 0; p < parts; p++) {
		const a = from + ((to - from) * p) / parts, b = from + ((to - from) * (p + 1)) / parts;
		out += `${stamp(a)} --> ${stamp(b)}\n${lines.slice(p * 2, p * 2 + 2).join('\n')}\n\n`;
	}
});
fs.writeFileSync(new URL('./directions-for-use-video.en.vtt', import.meta.url), out);
console.log('cues written');
