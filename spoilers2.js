"use strict";

/* Highest implemented episode */
const maxImplemented = 26;

/* Localized strings */

const job = {
	charlotte: {
		en: "(police officer)",
		fr: "(policière)"
	},
	peter: {
		en: "(psychologist)",
		fr: "(psychologue)"
	},
	peter2: {
		en: "(priest)",
		fr: "(prêtre)"
	},
	katharina: {
		en: "(school rector)",
		fr: "(directrice d’école)"
	},
	ulrich: {
		en: "(police officer)",
		fr: "(policier)"
	},
	hannah: {
		en: "(massage therapist)",
		fr: "(masseuse)"
	},
	regina: {
		en: "(hotel owner)",
		fr: "(propriétaire d’hôtel)"
	},
	aleksander: {
		en: "(nuclear plant director)",
		fr: "(directeur de la centrale)"
	},
	bernd: {
		en: "(old director of the nuclear plant)",
		fr: "(ancien directeur de la centrale)"
	},
	ines: {
		en: "(nurse)",
		fr: "(infirmière)"
	},
	claudia: {
		en: "(new director of the nuclear plant)",
		fr: "(nouvelle directrice de la centrale)"
	},
	egon: {
		en: "(police officer)",
		fr: "(policier)"
	},
	helge: {
		en: "(guard at the nuclear plant)",
		fr: "(garde à la centrale)"}
};

let stranger = {en: "The stranger", fr: "L’étranger"};
let missing = {en: "missing", fr: "disparu"};
let dead = {en: "dead", fr: "mort"};
let deadF = {en: "dead", fr: "morte"};
let inn = (year) => ({en: "in " + year, fr: "en " + year});
let in1888 = inn(1888);
let in1921 = inn(1921);
let in1953 = inn(1953);
let in1954 = inn(1954);
let in1986 = inn(1986);
let in1987 = inn(1987);
let in2020 = inn(2020);
let in2052 = inn(2052);
let in2053 = inn(2053);
let familyTree = {
	en: "Dark Family Tree",
	fr: "Arbre généalogique de Dark"
};
let seasonTxt = {en: "Season", fr: "Saison"};
let episodeTxt = {en: "Episode", fr: "épisode"};

let niy = {en: "Not available yet :(", fr: "Pas encore disponible :("};

let copyrightNetflix = {
	en: "Images and characters by",
	fr: "Images et personnages par"
};
let copyrightMe = {
	en: "Design of this page by",
	fr: "Conception de cette page par"
};

let showSpoilersFor = {
	en: "Show spoilers for",
	fr: "Afficher les spoilers pour"
};
let thisEpisode = {
	en: {true: "this episode?", false: "this episode and those before?"},
	fr: {true: "cet épisode?", false: "cet épisode et les précédents?"}
};

let hideSpoilers = {en: "hide spoilers", fr: "cacher les spoilers"};

let instructions = {
	en: [
		"Welcome to my spoiler-free guide to the characters of the series Dark.",
		"- Next episode: Right arrow key or swipe left",
		"- Previous episode: Left arrow key or swipe right"],
	fr: [
		"Bienvenue sur mon guide sans spoiler des personnages de la série Dark.",
		"- Épisode suivant : Flèche droite du clavier ou swipe à gauche",
		"- Épisode précédent : Flèche gauche du clavier or swipe à droite"]
};
let instructions2 = {
	en: "- Error or technical issue:",
	fr: "- Erreur ou problème technique :"
};
let instructions3 = {
	en: "Contact me",
	fr: "Contactez-moi"
};

const spoilerData = [
	/* Season 1, episode 1 */
	[
		[addCharacter, "franziska", ["Franziska Doppler"], "Franziska.jpg", {ax: 2.5, ay: 7}],
		[addCharacter, "charlotte", ["Charlotte Doppler", job.charlotte], "Charlotte.jpg", {ax: 1.5, ay: 4}],
		[addCharacter, "peter", ["Peter Doppler", job.peter], "Peter.jpg", {ax: 3.5, ay: 4}],
		[addCharacter, "helge", ["Helge Doppler"], "Helge.jpg", {ax: 2.5, ay: 2}],

		[addRelation, "charlotte", "peter"],
		[addChild, "charlotte+peter", "franziska"],

		[addCharacter, "magnus", ["Magnus Nielsen"], "Magnus.jpg", {ax: 5.25, ay: 7}],
		[addCharacter, "martha", ["Martha Nielsen"], "Martha.jpg", {ax: 6.75, ay: 7}],
		[addCharacter, "mikkel", ["Mikkel Nielsen"], {image: "Mikkel.jpg", comment: missing}, {ax: 8.25, ay: 7}],
		[addCharacter, "katharina", ["Katharina Nielsen", job.katharina], "Katharina.jpg", {ax: 5.5, ay: 4}],
		[addCharacter, "ulrich", ["Ulrich Nielsen", job.ulrich], "Ulrich.jpg", {ax: 8, ay: 4}],

		[addRelation, "ulrich", "katharina"],
		[addChild, "ulrich+katharina", "magnus"],
		[addChild, "ulrich+katharina", "martha"],
		[addChild, "ulrich+katharina", "mikkel"],

		[addCharacter, "mads", ["Mads Nielsen"], {year: 1986, image: "Mads.jpg", comment: missing}, {ax: 10, ay: 4}],
		[addCharacter, "jana", ["Jana Nielsen"], "Jana.jpg", {ax: 9, ay: 2}],

		[addChild, "jana", "ulrich"],
		[addChild, "jana", "mads"],

		[addRelation, "ulrich", "hannah", {z: 30, dx1: 20, dx2: 20, relationship: "relationship"}],

		[addCharacter, "bartosz", ["Bartosz Tiedemann"], "Bartosz.jpg", {ax: 18.5, ay: 7}],
		[addCharacter, "regina", ["Regina Tiedemann", job.regina], "Regina.jpg", {ax: 18.5, ay: 4}],

		[addChild, "regina", "bartosz"],
		[addRelation, "martha", "bartosz", {z: 20, dx1: 10, relationship: "relationship"}],

		[addCharacter, "jonas", ["Jonas Kahnwald"], "Jonas.jpg", {ax: 13, ay: 7}],
		[addCharacter, "michael", ["Michael Kahnwald"], {image: "Michael.jpg", comment: dead}, {ax: 12, ay: 4}],
		[addCharacter, "hannah", ["Hannah Kahnwald", job.hannah], "Hannah.jpg", {ax: 14, ay: 4}],
		[addCharacter, "ines", ["Ines Kahnwald"], "Ines.jpg", {ax: 12, ay: 2}],

		[addRelation, "michael", "hannah"],
		[addChild, "michael+hannah", "jonas"],

		[addRelation, "martha", "jonas", {z: 40, dx1: -10, relationship: "broke up"}],

		[addChild, "ines", "michael"],
	],
	/* Season 1, episode 2 */
	[
		[addCharacter, "tronte", ["Tronte Nielsen"], "Tronte.jpg", {ax: 10, ay: 2}],
		[setPosition, "jana", {ax: 7.5}],

		[deleteChild, "jana>ulrich"],
		[deleteChild, "jana>mads"],

		[addRelation, "jana", "tronte"],
		[addChild, "jana+tronte", "ulrich"],
		[addChild, "jana+tronte", "mads"],

		[addCharacter, "stranger", [stranger], "TheStranger.jpg", {ax: 20.25, ay: 6.25}],

		[addCharacter, "aleksander", ["Aleksander Tiedemann", job.aleksander], "Aleksander.jpg", {ax: 20, ay: 4}],
		[adjustPosition, "regina", {ax: -1.5}],

		[deleteChild, "regina>bartosz"],
		[addRelation, "regina", "aleksander"],
		[addChild, "regina+aleksander", "bartosz"],

		[setComment, "mikkel", 0, in1986],

		[addPhotoBefore, "ulrich", "UlrichYoung.jpg"],
		[addPhotoBefore, "katharina", "KatharinaYoung.jpg"],
	],
	/* Season 1, episode 3 */
	[
		[addPhotoBefore, "charlotte", "CharlotteYoung.jpg"],
		[addPhotoBefore, "helge", "HelgeAdult.jpg"],
		[addCharacter, "bernd", ["Bernd Doppler", job.bernd], {year: 1986, image: "Bernd.jpg"}, {ax: 2.5, ay: 0}],

		[addPhotoBefore, "jana", "JanaAdult.jpg"],
		[addPhotoBefore, "tronte", "TronteAdult.jpg"],

		[adjustPosition, "ines", {ax: 0.5}],
		[setName, "ines", 1, job.ines],
		[addPhotoBefore, "ines", "InesYoung.jpg"],
		[addPhotoBefore, "hannah", "HannahYoung.jpg"],

		[addPhotoBefore, "regina", "ReginaYoung.jpg"],
		[addCharacter, "claudia", ["Claudia Tiedemann", job.claudia], {year: 1986, image: "Claudia.jpg"}, {ax: 17, ay: 2}],

		[addChild, "claudia", "regina"],
		[addCharacter, "egon", ["Egon Tiedemann", job.egon], {year: 1986, image: "Egon.jpg"}, {ax: 17, ay: 0}],
	],
	/* Season 1, episode 4 */
	[
		[addCharacter, "elisabeth", ["Elisabeth Doppler"], "Elisabeth.jpg", {ax: 1.5, ay: 7}],
		[adjustPosition, "franziska", {ax: 1}],
		[addChild, "charlotte+peter", "elisabeth"],

		[addChild, "helge", "peter"],

		[addRelation, "magnus", "franziska", {relationship: "relationship"}],
	],
	/* Season 1, episode 5 */
	[
		[addCharacter, "noah", ["Noah"], "Noah.jpg", {ax: 15.5, ay: 6.25}],

		[setRelation, "ulrich+hannah", {relationship: "broke up", z: 20, dx1: 20, dx2: -20}],

		[deleteCharacter, "michael"],
		[deleteChild, "ines>michael"],
		[deleteRelation, "michael+hannah"],
		[deleteChild, "michael+hannah>jonas"],

		[addPhotoAfter, "mikkel", {year: 2019, image: "Michael.jpg"}],
		[setName, "mikkel", 0, "Mikkel Nielsen"],
		[setName, "mikkel", 1, "Michael Kahnwald"],
		[adjustPosition, "mikkel", {ay: -0.80}],
		[adjustPosition, "mikkel", {ax: 2.75}],
		[setComment, "mikkel", 1, dead],
		[setYear, "mikkel", 0, 1986],

		[setPosition, "jonas", {ax: 12.5}],
		[adjustPosition, "jonas", {ay: 1.20}],
		[setPositionRelation, "martha+jonas", {z: 20}],
		[adjustPosition, "martha", {ax: 1}],

		[addRelation, "mikkel", "hannah"],
		[addChild, "mikkel+hannah", "jonas"],
		[addChild, "ines", "mikkel", {dy: 240, dx: 10}],
		[adjustPositionChild, "ulrich+katharina>mikkel", {dx: -10}],
	],
	/* Season 1, episode 6 */
	[
		[setComment, "mads", 0, dead],
		[setComment, "jonas", 0, in1986],

		[addRelation, "tronte", "claudia", {dx1: 20, dx2: -20, relationship: "broke up"}],
	],
	/* Season 1, episode 7 */
	[
		[setName, "helge", 1, job.helge],
		[addPhotoBefore, "helge", {year: 1953, image: "HelgeYoung.jpg"}],

		[setComment, "jonas", 0, undefined],
	],
	/* Season 1, episode 8 */
	[
		[addCharacter, "greta", ["Greta Doppler"], {year: 1953, image: "Greta.jpg"}, {ax: 1, ay: 0}],
		[addPhotoBefore, "bernd", {year: 1953, image: "BerndAdult.jpg"}],
		[adjustPosition, "bernd", {ax: 1.5}],
		[addRelation, "greta", "bernd"],
		[addChild, "greta+bernd", "helge"],

		[addCharacter, "agnes", ["Agnes Nielsen"], {year: 1953, image: "Agnes.jpg"}, {ax: 10, ay: 0}],
		[addChild, "agnes", "tronte"],
		[addPhotoBefore, "tronte", {year: 1953, image: "TronteYoung.jpg"}],
		[adjustPosition, "jana", {ax: -0.5}],
		[adjustPosition, "ines", {ax: 0.5}],

		[addPhotoBefore, "egon", {year: 1953, image: "EgonAdult.jpg"}],
		[addPhotoBefore, "claudia", {year: 1953, image: "ClaudiaYoung.jpg"}],
		[addCharacter, "doris", ["Doris Tiedemann"], {year: 1953, image: "Doris.jpg"}, {ax: 16, ay: 0}],
		[addRelation, "doris", "egon"],
		[addChild, "doris+egon", "claudia"],
		[adjustPosition, "egon", {ax: 1}],

		[addCharacter, "tannhaus", ["H.G. Tannhaus"], {year: 1986, image: "HGTannhaus.jpg"}, {ax: 13.5, ay: 0}],
		[addPhotoBefore, "tannhaus", {year: 1953, image: "HGTannhausAdult.jpg"}],

		[setComment, "ulrich", 1, in1953],

		[setPositionChild, "ines>mikkel", {dx1: -30}],
	],
	/* Season 1, episode 9 */
	[
		[addPhotoBefore, "aleksander", {year: 1986, image: "AleksanderYoung.jpg"}],
		[setName, "aleksander", 0, "Boris Niewald"],
		[setName, "aleksander", 1, "Aleksander Tiedemann (Köhler)"],
		[setName, "aleksander", 2, job.aleksander],

		[addPhotoAfter, "claudia", {year: 2019, image: "ClaudiaOld.jpg"}],
	],
	/* Season 1, episode 10 */
	[
		[setComment, "helge", 2, dead],
		[setComment, "jonas", 0, in2052],
		[addPhotoAfter, "jonas", {year: 2019, image: "TheStranger.jpg"}],
		[deleteCharacter, "stranger"],
	],

	/* Season 2, episode 1 */
	[
		[setRelation, "martha+bartosz", {relationship: "broke up"}],

		[addPhotoBefore, "noah", {year: 1920, image: "NoahYoung.jpg"}],
		[setYear, "noah", 1, 1953],

		[addCharacter, "adam", ["Adam"], {year: 1920, image: "Adam.jpg"}, {ax: 20.25, ay: 1}],

		[addPhotoAfter, "elisabeth", {year: 2052, image: "ElisabethAdult.jpg"}],

		[setName, "greta", 0, "Greta Doppler"],
		[setName, "doris", 0, "Doris Tiedemann"],

		[setComment, "ulrich", 1, in1954],
		[setComment, "mikkel", 0, in1987],
		[setComment, "jonas", 0, in2053],

		[setImage, "regina", 1, "Regina2.jpg"],
	],
	/* Season 2, episode 2 */
	[
		[setPositionRelation, "tronte+claudia", {dx1: 120}],

		[addPhotoAfter, "ulrich", {year: 2052, image: "UlrichOld.jpg"}],
		[setComment, "ulrich", 2, in1987],
//		[setYear, "ulrich", 1, 1953],
		[adjustPosition, "ulrich", {ax: 0.5}],
		[adjustPosition, "mads", {ax: 1}],

		[setImage, "regina", 0, "ReginaYoung2.jpg"],
	],
	/* Season 2, episode 3 */
	[
		[addRelation, "doris", "agnes", {dx1: -20, dx2: 20, relationship: "relationship"}],

		[setPosition, "noah", {ax: 7.25, ay: 0}],
		[addSiblings, "agnes", "noah"],

		[setComment, "claudia", 2, deadF],
	],
	/* Season 2, episode 4 */
	[
		[setComment, "jonas", 0, in1921],

		[addPhotoBefore, "agnes", {year: 1920, image: "AgnesYoung.jpg"}],

		[deleteCharacter, "adam"],
		[addPhotoAfter, "jonas", {year: 1920, image: "Adam.jpg"}],
		[setName, "jonas", 1, "Adam"],

		[setRelation, "martha+jonas", {z: 5}],
	],
	/* Season 2, episode 5 */
	[
		[addChild, "noah", "charlotte", {dy: 230}],
	],
	/* Season 2, episode 6 */
	[
		[setComment, "jonas", 0, ""],

		[addPhotoAfter, "magnus", {year: 2052, image: "MagnusAdult.jpg"}],
		[addPhotoAfter, "franziska", {year: 2052, image: "FranziskaAdult.jpg"}],

		[adjustPosition, "franziska", {ax: 0.5}],
		[adjustPosition, "magnus", {ax: 1.25}],
		[adjustPosition, "martha", {ax: 1}],
	],
	/* Season 2, episode 7 */
	[
		[setComment, "hannah", 1, in1954],
		[setYear, "hannah", 1, 1953],
		[setComment, "egon", 1, dead],
	],
	/* Season 2, episode 8 */
	[
		[addRelation, "noah", "elisabeth", {z: 40, dx1: 0}],
		[deleteChild, "noah>charlotte"],
		[addChild, "noah+elisabeth", "charlotte", {dx: -125, dxx: 0}],

		[setComment, "noah", 1, dead],
		[setComment, "martha", 0, deadF],
		[setComment, "claudia", 1, in2020],

		[addPhotoAfter, "martha", {year: 2019, image: "MarthaOther.jpg", otherWorld: true}],
	],

	/* Season 3, episode 1 */
	[
		[setComment, "bernd", 1, dead],
		[setComment, "jonas", 1, in1888],
		[setComment, "martha", 1, in1888],

		[addCharacter, "unknown", ["The Unknown"], {year: 2019, image: "Unknown.jpg"}, {ax: 16, ay: 6.25}],
		[addPhotoAfter, "unknown", {year: 2019, image: "Unknown.jpg"}],
		[addPhotoAfter, "unknown", {year: 2019, image: "Unknown.jpg"}],
	],
	/* Season 3, episode 2 */
	[
		[setComment, "katharina", 1, in1987],
		[setComment, "regina", 1, deadF],
		[setComment, "charlotte", 1, in2053],
		[setComment, "noah", 0, in2020],
		[setComment, "bartosz", 0, in1888],
		[setComment, "franziska", 0, in1888],
		[setComment, "magnus", 0, in1888],
	],
	/* Season 3, episode 3 */
	[
		[setComment, "martha", 1, in2053],
	],
	/* Season 3, episode 4 */
	[
		[addRelation, "hannah", "egon", {relationship: "relationship", dx1: 20, dx2: 20}],
		[setComment, "agnes", 1, in2053],
	],
	/* Season 3, episode 5 */
	[
		[setComment, "jonas", 2, in2053],
		[setComment, "claudia", 1, in2053],
		[addPhotoBefore, "peter", {year: 1953, image: "PeterYoung.jpg"}],
		[setComment, "peter", 1, dead],
		[setComment, "katharina", 1, dead],
		[addPhotoBefore, "jonas", {year: 2020, image: "Jonas.jpg"}],
		[setComment, "jonas", 1, dead],
		[setComment, "jonas", 0, in2053],
		[addPhotoAfter, "bartosz", {year: 2052, image: "BartoszAdult.jpg"}],
	],
	/* Season 3, episode 6 */
	[
	],
	/* Season 3, episode 7 */
	[
		[addCharacter, "silja", ["Silja"], {year: 2052, image: "Silja.jpg"}, {ax: 20.5, ay: 7}],
		[addRelation, "silja", "bartosz", {relationship: "married", dx2: 20}],
		[setComment, "jonas", 0, ""],
		[setComment, "silja", 0, deadF],
		[addChild, "silja+bartosz", "noah", {dx: -125, dy: 40, dy2: -20, dxx: 2.75 / 2}],
		[addChild, "hannah+egon", "silja", {dy: 40}],
		[setComment, "hannah", 1, deadF],
	],
	/* Season 3, episode 8 */
	[
		[addChild, "martha+jonas", "unknown", {dxx: 0, dx: -100}],
	],
];

const spoilerDataMarthasWorld = [
	/* Season 3, episode 1 */
	[
		[addCharacter, "elisabeth", ["Elisabeth Doppler"], "Elisabeth.jpg", {ax: 1.5, ay: 7}],
		[addCharacter, "franziska", ["Franziska Doppler"], "Franziska.jpg", {ax: 4, ay: 7}],
		[addCharacter, "magnus", ["Magnus Nielsen"], "Magnus.jpg", {ax: 6.5, ay: 7}],
		[addCharacter, "martha", ["Martha Nielsen"], "MarthaOther.jpg", {ax: 8.75, ay: 7}],
		[addCharacter, "mikkel", ["Mikkel Nielsen"], "Mikkel.jpg", {ax: 11, ay: 7}],
		[addCharacter, "bartosz", ["Bartosz Tiedemann"], "Bartosz.jpg", {ax: 18.5, ay: 7}],

		[addCharacter, "ulrich", ["Ulrich Nielsen"], "Ulrich.jpg", {ax: 11, ay: 4}],
		[addCharacter, "katharina", ["Katharina Nielsen"], "Katharina.jpg", {ax: 5.5, ay: 4}],
		[addCharacter, "hannah", ["Hannah Kahnwald"], "Hannah.jpg", {ax: 14, ay: 4}],

		[addCharacter, "peter", ["Peter Doppler", job.peter2], "Peter.jpg", {ax: 3.5, ay: 4}],
		[addCharacter, "charlotte", ["Charlotte Doppler", job.charlotte], "Charlotte.jpg", {ax: 1.5, ay: 4}],
		[addCharacter, "helge", ["Helge Doppler"], "Helge.jpg", {ax: 2.5, ay: 2}],

		[addCharacter, "regina", ["Regina Tiedemann"], {image: "Regina.jpg", comment: deadF}, {ax: 17, ay: 4}],
		[addChild, "regina", "bartosz"],

		[addRelation, "ulrich", "katharina", {relationship: "broke up", dx1: -20}],
		[addRelation, "ulrich", "hannah", {dx1: 30}],
		[addRelation, "ulrich", "charlotte", {relationship: "relationship", dx1: 10, dx2: 20, z: 30}],
		[addRelation, "charlotte", "peter"],
		[addChild, "charlotte+peter", "franziska"],
		[addChild, "charlotte+peter", "elisabeth"],
		[addChild, "ulrich+katharina", "magnus"],
		[addChild, "ulrich+katharina", "martha"],
		[addChild, "ulrich+katharina", "mikkel"],
	],
	/* Season 3, episode 2 */
	[
	],
	/* Season 3, episode 3 */
	[
		[addPhotoAfter, "martha", {year: 2052, image: "Eva.jpg"}],
		[setName, "martha", 1, "Eva"],
	],
	/* Season 3, episode 4 */
	[
		// Lots of things but too imprecise notes…
	],
	/* Season 3, episode 5 */
	[
	],
	/* Season 3, episode 6 */
	[
	],
	/* Season 3, episode 7 */
	[
	],
	/* Season 3, episode 8 */
	[
	],
];

const spoilerDataOriginalWorld = [ [
	[addCharacter, "peter", ["Peter Doppler", job.peter], "Peter.jpg", {ax: 3.5, ay: 4}],
	[addCharacter, "helge", ["Helge Doppler"], "Helge.jpg", {ax: 2.5, ay: 2}],

	[addCharacter, "katharina", ["Katharina Nielsen", job.katharina], "Katharina.jpg", {ax: 5.5, ay: 4}],

	[addCharacter, "regina", ["Regina Tiedemann", job.regina], "Regina.jpg", {ax: 18.5, ay: 4}],

	[addCharacter, "hannah", ["Hannah Kahnwald", job.hannah], "Hannah.jpg", {ax: 14, ay: 4}],

	[addCharacter, "bernd", ["Bernd Doppler", job.bernd], {year: 1986, image: "Bernd.jpg"}, {ax: 2.5, ay: 0}],

	[addCharacter, "claudia", ["Claudia Tiedemann", job.claudia], {year: 1986, image: "Claudia.jpg"}, {ax: 17, ay: 2}],

	[addCharacter, "egon", ["Egon Tiedemann", job.egon], {year: 1986, image: "Egon.jpg"}, {ax: 17, ay: 0}],

	[addCharacter, "greta", ["Greta Doppler"], {year: 1953, image: "Greta.jpg"}, {ax: 1, ay: 0}],

	[addCharacter, "doris", ["Doris Tiedemann"], {year: 1953, image: "Doris.jpg"}, {ax: 16, ay: 0}],

	[addCharacter, "tannhaus", ["H.G. Tannhaus"], {year: 1986, image: "HGTannhaus.jpg"}, {ax: 13.5, ay: 0}],
]];
// 	// Franziska, Elizabeth
// 	// Magnus
// 	// Martha
// 	// Mikkel
// 	// Bartosz
// 	// Ulrich
// 	// Katharina
// 	// Hannah

// 	// Charlotte
// 	// Helge
// 	// Peter
// 	// Regina already dead

// 	world = worldJonas;

// 	if (ep <= 19)
// 		return;
// 	/* Season 3, episode 2 */


// 	if (ep <= 20)
// 		return;
// 	/* Season 3, episode 3 */


// 	if (ep <= 21)
// 		return;
// 	/* Season 3, episode 4 */


// 	if (ep <= 22)
// 		return;
// 	/* Season 3, episode 5 */


// 	if (ep <= 23)
// 		return;
// 	/* Season 3, episode 6 */


// 	if (ep <= 24)
// 		return;
// 	/* Season 3, episode 7 */


// 	if (ep <= 25)
// 		return;
// 	/* Season 3, episode 8 */
// }
