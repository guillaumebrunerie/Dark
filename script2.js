/* On page load, we get the current language/episode/spoiler level from local
   storage (or from the URL) and draw the page */

"use strict";

// Global variables
let lang;
let episode;
let spoiler;
let world;

// Languages
const availableLangs = ["en", "fr"];
const defaultLang = "en";

// Get the values from either the URL, local storage, or default values
const initGlobals = () => {
	const queryString = window.location.search;
	const urlParams = new URLSearchParams(queryString);

	const getValue = (urlKey, lsKey, def) => (
		urlParams.get(urlKey) ?? localStorage.getItem(lsKey) ?? def
	);

	lang = getValue("hl", "lang", "fr");
	episode = parseInt(getValue("ep", "episode", 0), 10);
	spoiler = parseInt(getValue("sp", "spoiler", 0), 10);
	world   = parseInt(getValue("wd", "world", 0), 10);

	sanitizeAndSaveGlobals();
};

// Sanitize the values
const sanitizeAndSaveGlobals = () => {
	lang = availableLangs.includes(lang) ? lang : defaultLang;
	episode = Math.max(0, Math.min(26, episode));
	spoiler = Math.max(0, Math.min(26, spoiler));
	const maxWorld = (episode <= 18 || spoiler <= 18) ? 0 : 1;
	const minWorld = (episode <= 25 || spoiler <= 25) ? 0 : -1;
	world = Math.max(minWorld, Math.min(maxWorld, world));

	localStorage.setItem('episode', episode);
	localStorage.setItem('spoiler', spoiler);
	localStorage.setItem('world', world);
	localStorage.setItem('lang', lang);
};

window.onload = () => {
	initGlobals();
	redrawPage();
};

window.onresize = () => redrawPage();


/* Event listeners and swipe support */

const keyDown = (e) => {
	if (e.key === "ArrowRight") {
		e.preventDefault();
		nextEpisode();
	} else if (e.key === "ArrowLeft") {
		e.preventDefault();
		previousEpisode();
	} else if (e.key === "ArrowDown") {
		e.preventDefault();
		worldDown();
	} else if (e.key === "ArrowUp") {
		e.preventDefault();
		worldUp();
	}
};

let touchX = 0;
let touchY = 0;
let startTime = 0;

const touchStart = (e) => {
	touchX = e.changedTouches[0].screenX;
	touchY = e.changedTouches[0].screenY;
	startTime = new Date().getTime();
};

const touchEnd = (e) => {
	const dx = e.changedTouches[0].screenX - touchX;
	const dy = e.changedTouches[0].screenY - touchY;
	const dtime = new Date().getTime() - startTime;

	if (dtime >= 1000 || Math.abs(dy) >= 50 || Math.abs(dx) <= 50)
		return;

	if (dx < 0)
		nextEpisode();
	else
		previousEpisode();
};

document.addEventListener("keydown", keyDown);
//document.addEventListener("click", reduce);
document.addEventListener("touchend", touchEnd);
document.addEventListener("touchstart", touchStart);

/* Functions to change the current page */

const showSpoiler = () => {
	spoiler = episode;
	sanitizeAndSaveGlobals();
	redrawPage();
};

const hideSpoiler = () => {
	spoiler = episode - 1;
	sanitizeAndSaveGlobals();
	redrawPage();
};

const nextEpisode = () => {
	episode++;
	sanitizeAndSaveGlobals();
	redrawPage();
};

const previousEpisode = () => {
	episode--;
	sanitizeAndSaveGlobals();
	redrawPage();
};

const worldDown = () => {
	world--;
	sanitizeAndSaveGlobals();
	redrawPage();
};

const worldUp = () => {
	world++;
	sanitizeAndSaveGlobals();
	redrawPage();
};

const enableFullscreen = () => {
	document.body.requestFullscreen().catch(() => {});
	screen.orientation.lock("landscape").catch(() => {});
};

const disableFullscreen = () => {
	document.exitFullscreen().catch(() => {});
};

const changeLanguage = () => {
	lang = (lang === "fr") ? "en" : "fr";
	sanitizeAndSaveGlobals();
	redrawPage();
};

/**
	Magnifying and reducing
*/

const magnify = (e, obj) => {
	/* We prevent reducing due to clicking on the document */
	e.stopPropagation();

	/* If we clicked on the magnified character, we reduce it */
	if (obj.getAttribute("id") == "magnified") {
		reduce();
		return;
	}

	/* We reduce the (potential) other magnified character */
	reduce();

	/* No enlarging if this episode is locked */
	if (episode > spoiler)
		return;

	/* We compute whether it is out of bounds */
	const layout = getLayout();
	const bboxOld = obj.getBBox();
	const bbox = {
		x: bboxOld.x - bboxOld.width,
		y: bboxOld.y - bboxOld.height,
		width: 3 * bboxOld.width,
		height: 3 * bboxOld.height
	};
	const xTranslation = (
		(bbox.x < layout.left)
			? layout.left - bbox.x
			: (bbox.x + bbox.width > layout.right ? layout.right - bbox.x - bbox.width : 0)
	);
	const yTranslation = (
		(bbox.y < layout.top)
			? layout.top - bbox.y
			: (bbox.y + bbox.height > layout.bottom ? layout.bottom - bbox.y - bbox.height : 0)
	);

	/* We magnify it and translate it to put it in view */
	obj.style.transform = `translate(${xTranslation}px, ${yTranslation}px) scale(3)`;

	/* z-index hack */
	obj.setAttribute("id", "magnified");
};

const reduce = () => {
	const magnified = document.getElementById("magnified");

	if (magnified) {
		magnified.style.transform = "";
		magnified.removeAttribute("id");
	}
};

/* Main function that redraws the whole page */

const redrawPage = () => {
	document.title = familyTree[lang];
	document.documentElement.lang = lang;

	/* Set up the viewBox (constant for now, may change for season 3) */
	const containerNode = document.getElementById("tree");
	containerNode.setAttribute("viewBox", `0 -190 2150 1140`);

	/* Set up the bounds of the SVG */
	const bbox = calculateViewport(containerNode);
	const layout = {
		left: bbox.x + 25,
		right: bbox.width + bbox.x - 25,
		top: bbox.y + 25,
		bottom: bbox.height + bbox.y - 25
	};
	const hFactor = bbox.width/2150 * 100;

	/* Generate the background */
	const seasonNum = episode <= 10 ? 1 : (episode <= 18 ? 2 : 3);
	const background = generateBackground({bbox, seasonNum});
	const backgroundNode = document.getElementById("treeBackground");
	backgroundNode.innerHTML = background;

	/* We load either
		- the current episode if it is unlocked
		- the last unlocked episode
		- episode 1 if no episode has been unlocked yet
			(it will be blurred anyway)
	*/
	const episodeToLoad = episode <= spoiler ? episode : (spoiler || 1);
	const spoilers = (
		(world == 0)
			? spoilerData.slice(0, episodeToLoad)
			: (
				(world == 1)
					? spoilerDataMarthasWorld.slice(0, episodeToLoad - 18)
					: spoilerDataOriginalWorld
			)
	);
	const data = spoilers.reduce(applySpoilers, {});
	const newData = computePositions(data, hFactor);
	const contents = generateContents(newData, lang);

	const contentsNode = document.getElementById("treeContents");
	contentsNode.innerHTML = contents;
	contentsNode.setAttribute("stroke", ["lightgrey", "purple", "green"][world]);

	/* Adapt the sizes of comment boxes */
	for (const element of document.getElementsByClassName("comment")) {
		const bbox = element.getBBox();
		const rectangle = document.getElementById("R" + element.id.substring(1));
		rectangle.setAttribute("width", bbox.width + 10);
		rectangle.setAttribute("x", bbox.x - 5);
	}

	/* Generate and load the UI */
	const {ui, isBlurred} = (
		generateUI({bbox, layout, lang, episode, spoiler, maxImplemented})
	);
	const uiNode = document.getElementById("treeUI");
	uiNode.innerHTML = ui;
	contentsNode.setAttribute("class", isBlurred ? "" : "enabled");
};

const getLayout = () => {
	const containerNode = document.getElementById("tree");
	const bbox = calculateViewport(containerNode);
	return {
		left: bbox.x + 25,
		right: bbox.width + bbox.x - 25,
		top: bbox.y + 25,
		bottom: bbox.height + bbox.y - 25
	};
};

/**
	Turn the spoiler data into an object containing their logical positions
	and such.
*/

const addCharacter = (world, label, names, image, position) => {
	if (typeof(image) === "string")
		image = {image};

	if (!image.year)
		image.year = 2019;

	const character = {names: [...names], images: [image], ...position};

	return {...world, characters: {...world.characters, [label]: character}};
};

const addRelation = (world, label1, label2, d = {}) => {
	const relation = {
		label1,
		label2,
		z: d.z || 20,
		dx1: d.dx1 || 0,
		dx2: d.dx2 || 0,
		relationship: d.relationship || "married",
		showFirst: d.showFirst || false
	};
	return {...world, relations: {...world.relations, [`${label1}+${label2}`]: relation}};
};

const setRelation = (world, label, d) => {
	const oldRelation = world.relations[label];
	return {...world, relations: {...world.relations, [label]: {...oldRelation, ...d}}};
};

const addChild = (world, parents, child, d = {}) => {
	const childRelation = {
		parents,
		child,
		dy: d.dy || 20,
		dx: d.dx || 0,
		dy2: d.dy2,
		showFirst: d.showFirst || false,
		dxx: d.dxx
	};

	return {...world, children: {...world.children, [`${parents}>${child}`]: childRelation}};
};

const addSiblings = (world, label1, label2) => {
	return {...world, siblings: {...world.siblings, [`${label1}~${label2}`]: {label1, label2}}};
};

const setPosition = (world, label, values) => {
	const newElement = {...world.characters[label], ...values};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const setPositionRelation = (world, label, values) => {
	const newElement = {...world.relations[label], ...values};
	return {...world, relations: {...world.relations, [label]: newElement}};
};

const setPositionChild = (world, label, values) => {
	const newElement = {...world.children[label], ...values};
	return {...world, children: {...world.children, [label]: newElement}};
};

const adjustPosition = (world, label, values) => {
	const newElement = {...world.characters[label]};
	Object.keys(values).forEach(k => newElement[k] += values[k]);
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const adjustPositionChild = (world, label, values) => {
	const newElement = {...world.children[label]};
	Object.keys(values).forEach(k => newElement[k] += values[k]);
	return {...world, children: {...world.children, [label]: newElement}};
};

const adjustPositionRelation = (world, label, values) => {
	const newElement = {...world.relations[label]};
	Object.keys(values).forEach(k => newElement[k] += values[k]);
	return {...world, relations: {...world.relations, [label]: newElement}};
};

const deleteChild = (world, label) => {
	const {[label]: _, ...newChildren} = world.children;
	return {...world, children: newChildren};
};

const deleteCharacter = (world, label) => {
	const {[label]: _, ...newCharacters} = world.characters;
	return {...world, characters: newCharacters};
};

const deleteRelation = (world, label) => {
	const {[label]: _, ...newRelations} = world.relations;
	return {...world, relations: newRelations};
};

const setComment = (world, label, index, comment) => {
	const oldElement = world.characters[label];
	const images = [...oldElement.images];
	images[index] = {...images[index], comment};
	const newElement = {...oldElement, images};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const setImage = (world, label, index, image) => {
	const oldElement = world.characters[label];
	const images = [...oldElement.images];
	images[index] = {...images[index], image};
	const newElement = {...oldElement, images};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const setYear = (world, label, index, year) => {
	const oldElement = world.characters[label];
	const images = [...oldElement.images];
	images[index] = {...images[index], year};
	const newElement = {...oldElement, images};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const addPhotoBefore = (world, label, image) => {
	if (typeof(image) === "string")
		image = {year: 1986, image: image};

	const oldElement = world.characters[label];
	const newElement = {...oldElement, images: [image, ...oldElement.images]};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const addPhotoAfter = (world, label, image) => {
	if (typeof(image) === "string")
		image = {year: 1986, image: image};

	const oldElement = world.characters[label];
	const newElement = {...oldElement, images: [...oldElement.images, image]};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const setName = (world, label, index, name) => {
	const oldElement = world.characters[label];
	const newNames = oldElement.names;
	newNames[index] = name;
	const newElement = {...oldElement, names: newNames};
	return {...world, characters: {...world.characters, [label]: newElement}};
};

const applySpoiler = (world, [type, ...args]) => type(world, ...args);

const applySpoilers = (world, spoilers) => spoilers.reduce(applySpoiler, world);


/**
	Turn the logical positions into actual positions.
*/

const computeCharacterPosition = (hFactor, {names, images, ax, ay}) => {
	return {
		/* Keep the names and the images */
		names,
		images,

		/* Compute the actual position */
		x: ax * hFactor,
		y: ay * 100,
	};
};

const computeRelationPosition = (
	characterPositions,
	{label1, label2, relationship, dx1, dx2, z}
) => {
	/* Compute the position at the first character */
	const position1 = characterPositions[label1];
	const x1 = position1.x + dx1;
	const y1 = position1.y + 60 + 20 * position1.names.length;

	/* Compute the position at the second character */
	const position2 = characterPositions[label2];
	const x2 = position2.x + dx2;
	const y2 = position2.y + 60 + 20 * position2.names.length;

	/* Compute the middle point */
	const yM = Math.max(y1, y2) + z;
	const x = (x1 + x2) / 2;

	/* Return the final result */
	return {relationship, x1, x2, y1, y2, yM, x};
};

const computeChildPosition = (
	hFactor,
	characterPositions,
	relationPositions,
	{parents, child, dx1, dx, dy, dy2, dxx}
) => {
	const positionParents = relationPositions[parents] || characterPositions[parents];
	const positionChild = characterPositions[child];
	return {
		dx1,
		x1: positionParents.x + (dx1 || 0),
		y1: positionParents.yM || positionParents.y + 60 + 20 * positionParents.names.length,
		x2: positionChild.x + dx,
		y2: positionChild.y - 60 + (dy2 || 0),
		dy,
		x3: dxx !== undefined ? positionChild.x + dxx * hFactor : undefined,
	};
};

const computeSiblingsPosition = (characterPositions, {label1, label2}) => {
	const position1 = characterPositions[label1];
	const position2 = characterPositions[label2];
	return {
		x1: position1.x,
		x2: position2.x,
		y1: position1.y - 60,
		y2: position2.y - 50,
	};
};

const objectMap = (obj, f) => {
	if (!obj)
		return {};
	return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, f(v)]));
};

const computePositions = (
	{characters, relations, children, siblings},
	hFactor
) => {
	characters = objectMap(
		characters,
		character => computeCharacterPosition(hFactor, character)
	);
	relations = objectMap(
		relations,
		relation => computeRelationPosition(characters, relation)
	);
	children = objectMap(
		children,
		child => computeChildPosition(hFactor, characters, relations, child)
	);
	siblings = objectMap(
		siblings,
		sibling => computeSiblingsPosition(characters, sibling)
	);
	return {characters, relations, children, siblings};
};


/**
	Turning the actual positions into SVG.
*/


const dasharrays = {
	2085: "20 3",
	2052: "9 3",
	2019: "",
	1986: "6",
	1953: "3 9",
	1920: "3 19"
};

const displayImage = (x, y, {image, year, comment, otherWorld}, i, nbImages, lang) => {
	const currentX = x - nbImages * 53 + i * 106 + 3;

	/* The image itself */
	const imageSVG = (
		`<image x="${currentX}" y="${y - 50}" width="100" height="100"` +
			`preserveAspectRatio="none" href="photos/${image}"/>`
	);

	/* The border of the image */
	const borderSVG = (
		`<rect x="${currentX}" y="${y - 50}" width="100" height="100" rx="3"` +
			`stroke-dasharray="${dasharrays[year]}" fill="none"` +
			`stroke-width="3" ${otherWorld ? `stroke="purple"` : ""}"/>`
	);

	const getCommentColor = (comment) => {
		switch (comment) {
			case missing:
				return "red";
			case dead:
			case deadF:
				return "darkred";
			case in1888:
				return "grey";
			case in1921:
				return "black";
			case in1953:
				return "darkcyan";
			case in1954:
				return "darkcyan";
			case in1986:
				return "blue";
			case in1987:
				return "blue";
			case in2020:
				return "purple";
			case in2052:
				return "green";
			case in2053:
				return "green";
			default:
				throw new Error("incorrect year");
		}
	};

	const rectId = "R" + Math.round(x) + "_" + Math.round(y) + "_" + i;
	const textId = "T" + Math.round(x) + "_" + Math.round(y) + "_" + i;
	const commentSVG = comment ? (
		`<rect x="${currentX - 30 + 50}" y="${y + 28}" width="60" height="18"` +
			`rx="5" stroke-width="2" stroke="${getCommentColor(comment)}"` +
			`fill="darkgrey" id="${rectId}"/>` +
		`<text x="${currentX + 50}" y="${y + 37}" font-size="12" class="comment"` +
			`id="${textId}" stroke-width="0">` +
			`${comment[lang]}` +
		`</text>`
	) : "";
	return (imageSVG + borderSVG + commentSVG);
};

const displayName = (x, y, name, i, lang) => (
	`<text x="${x}" y="${y + 70 + 20 * i}" class="name">${name[lang] ?? name}</text>`
);

const displayPerson = ({x, y, names, images}, lang) => {
	const nbImages = images.length;

	/* Background rectangle */
	const backgroundSVG = (
		`<rect x="${x - nbImages * 53 - 1}" y="${y - 54}"` +
			`width="${106 * nbImages + 2}" height="${108}"` +
			`fill="black" stroke="black" rx="6"/>`
	);

	const imagesSVG = images.map((image, i) => displayImage(x, y, image, i, nbImages, lang)).join("");
	const namesSVG = names.map((name, i) => displayName(x, y, name, i, lang)).join("");

	return (
		`<g class="button" onclick="magnify(arguments[0], this)">` +
			backgroundSVG +
			imagesSVG +
			namesSVG +
		`</g>`
	);
}

const displayRelation = ({x1, x2, y1, y2, yM, relationship}) => {
	const dashArray = {
		"relationship": `stroke-dasharray="7 3"`,
		"broke up":     `stroke-dasharray="2 8"`,
		"married":      "",
	}[relationship];
	const strokeWidth = (relationship === "married") ? 3 : 2;

	return (
		`<path d="M ${x1} ${y1} V ${yM} H ${x2} V ${y2}" stroke="lightgrey"` +
			`stroke-width="${strokeWidth}" fill="none" ${dashArray}></path>`
	);
};

const displaySiblings = ({x1, x2, y1, y2}) => `
<path d="M ${x1} ${y1} v -20 H ${x2} v 20"
      stroke="lightgrey" stroke-width="3" fill="none"></path>`;

const displayChild = ({x1, x2, y1, y2, dy, x3}) => {
	const lastPart = x3 === undefined ? `V ${y2}` : `V ${y2 - 20} H ${x3} v 20`;

	return (
		`<path d="M ${x1} ${y1} v ${dy} H ${x2} ${lastPart}" ` +
			`stroke="lightgrey" stroke-width="3" fill="none"/>`
	);
};

/**
	Generate the final SVG.
*/

const generateContents = ({characters, relations, children, siblings}, lang) => {
	const charactersSVG = (
		Object.values(characters)
			.map(character => displayPerson(character, lang))
			.join("\n")
	);
	const relationsSVG = (
		Object.values(relations)
			.map(relation => displayRelation(relation, lang))
			.join("\n")
	);
	const childrenSVG = (
		Object.values(children)
			.map(child => displayChild(child, lang))
			.join("\n")
	);
	const siblingsSVG = (
		Object.values(siblings)
			.map(sibling => displaySiblings(sibling, lang))
			.join("\n")
	);
	return relationsSVG + childrenSVG + siblingsSVG + charactersSVG;
};

/**
	Generate the UI
*/

const generateBackground = ({bbox, seasonNum}) => `
<image href="photos/background${seasonNum}.jpg" x="0" y="-190"
       width="${bbox.width/3}" height="1140" preserveAspectRatio="none"
       filter="url(#backgroundBlur)"/>
<image href="photos/background${seasonNum}.jpg" x="${bbox.width/3}" y="-190"
       width="${bbox.width/3}" height="1140" preserveAspectRatio="none"
       filter="url(#backgroundBlur)"/>
<image href="photos/background${seasonNum}.jpg" x="${2*bbox.width/3}" y="-190"
       width="${bbox.width/3}" height="1140" preserveAspectRatio="none"
       filter="url(#backgroundBlur)"/>
`;

const generateTitlePage = ({bbox, lang}) => `
<image href="photos/background.jpg" x="0" y="-190" width="${bbox.width}"
       height="1140" preserveAspectRatio="none" filter="url(#background)"/>

<text x="${bbox.width/2}" y="-120" font-size="80" class="title">
  ${familyTree[lang]}
</text>

<text y="160" font-size="40" class="instructions">
  ${instructions[lang].map(line => `<tspan x="150" dy="90">${line}</tspan>`).join("")}
  <tspan x="150" dy="90">
    ${instructions2[lang]} <a href="mailto:guillaume.brunerie@gmail.com">${instructions3[lang]}</a>
  </tspan>
</text>`;

const generateTitleBar = ({bbox, lang, seasonNum, episodeNum}) => `
<text x="${bbox.width/2}" y="-140" font-size="40" class="title">
  ${familyTree[lang]} : ${seasonTxt[lang]} ${seasonNum}, ${episodeTxt[lang]} ${episodeNum}
</text>`;

const generateLanguageButton = ({bbox, lang}) => `
<a href="#" onclick="changeLanguage();">
  <image href="photos/${(lang == "en") ? "fr" : "en"}.png"
         x="${bbox.width - 75}" y="-165" width="50" height="50"/>
</a>`;

const generateCredits = ({layout, lang}) => (
	`
<text x="${layout.right}" y="910" class="copyright">
  ${copyrightNetflix[lang]} <a href="https://www.netflix.com/title/80100172">Netflix</a>
</text>`
	+
	`
<text x="${layout.right}" y="930" class="copyright">
  ${copyrightMe[lang]} <a href="https://guillaumebrunerie.github.io">Guillaume Brunerie</a>
</text>`
);

const generateEnableFullscreenButton = ({bbox, layout}) => {
	/* Display the button bigger in portait mode */
	const scaling = (bbox.height > bbox.width) ? (
		`transform="translate(${-2*layout.right - 10} ${-2*850 + 25}) scale(3)"`
	) : "";

	return `
<g ${scaling}><g class="button" onclick="enableFullscreen()">
  <rect x="${layout.right - 52}" y="800" width="54" height="49" stroke="black"
        stroke-width="2" rx="5" fill="darkgrey"/>
  <path d="M ${layout.right - 25} 827 m -10   5 l -10  10 v -10
           M ${layout.right - 25} 827 m -10   5 l -10  10 h  10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
  <path d="M ${layout.right - 25} 827 m  10   5 l  10  10 v -10
           M ${layout.right - 25} 827 m  10   5 l  10  10 h -10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
  <path d="M ${layout.right - 25} 827 m  10 -10 l  10 -10 v  10
           M ${layout.right - 25} 827 m  10 -10 l  10 -10 h -10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
  <path d="M ${layout.right - 25} 827 m -10 -10 l -10 -10 v  10
           M ${layout.right - 25} 827 m -10 -10 l -10 -10 h  10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
</g>`;
};

const generateDisableFullscreenButton = ({layout}) => `
<g class="button" onclick="disableFullscreen()">
  <rect x="${layout.right - 52}" y="800" width="54" height="49" stroke="black"
        stroke-width="2" rx="5" fill="darkgrey"/>
  <path d="M ${layout.right - 25} 827 m -20  15 l  10 -10 v  10
           M ${layout.right - 25} 827 m -20  15 l  10 -10 h -10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
  <path d="M ${layout.right - 25} 827 m  20  15 l -10 -10 v  10
           M ${layout.right - 25} 827 m  20  15 l -10 -10 h  10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
  <path d="M ${layout.right - 25} 827 m  20 -20 l -10  10 v -10
           M ${layout.right - 25} 827 m  20 -20 l -10  10 h  10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
  <path d="M ${layout.right - 25} 827 m -20 -20 l  10  10 v -10
           M ${layout.right - 25} 827 m -20 -20 l  10  10 h -10" stroke="black"
        stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
        fill="none"/>
</g>`;

const generateHideSpoilersButton = ({bbox, lang}) => `
<a href="#" onclick="hideSpoiler();">
  <text x="${bbox.width - 125}" y="-140" font-size="20" class="title hide-spoilers">
    (${hideSpoilers[lang]})
  </text>
</a>`;

const generateNIYPage = ({bbox, lang}) => `
<text x="${bbox.width/2}" y="400" font-size="80" class="large-title">
  ${niy[lang]}
</text>`;

const generateShowSpoilersPage = ({bbox, lang, immediateSpoiler}) => `
<text x="${bbox.width/2}" y="150" font-size="80" class="large-title">
  ${showSpoilersFor[lang]}
</text>
<text x="${bbox.width/2}" y="250" font-size="80" class="large-title">
  ${thisEpisode[lang][immediateSpoiler]}
</text>`;

const generateShowSpoilersButton = ({bbox}) => `
<g class="button" onclick="showSpoiler();">
  <g>
    <path d="M ${bbox.width/2 - 100} 470 a 200 350 0 0 1 200 0 a 200 350 0 0 1 -200 0 z"
          stroke="black" stroke-width="22" fill="lightgrey""/>
    <path d="M ${bbox.width/2 - 100} 470 a 200 350 0 0 1 200 0 a 200 350 0 0 1 -200 0 z"
          stroke="lightgrey" stroke-width="16" fill="lightgrey"/>
    <path d="M ${bbox.width/2 - 100} 470 a 200 350 0 0 1 200 0 a 200 350 0 0 1 -200 0 z"
          stroke="black" stroke-width="10" fill="lightgrey"/>
    <circle cx="${bbox.width/2}" cy="470" r="45" stroke="black" stroke-width="10" fill="darkgrey"/>
    <circle cx="${bbox.width/2}" cy="470" r="16" stroke="black" stroke-width="10" fill="black"/>
    <circle cx="${bbox.width/2 + 8}" cy="462" r="6" stroke="lightgrey" stroke-width="10" fill="lightgrey"/>
  </g>
</g>`;

const generateUI = ({bbox, layout, lang, episode, spoiler, maxImplemented}) => {
	const seasonNum = episode <= 10 ? 1 : (episode <= 18 ? 2 : 3);
	const episodeNum = episode - {1: 0, 2: 10, 3: 18}[seasonNum];

	const isTitlePage = episode == 0;
	const isNotImplemented = episode > maxImplemented;
	const canHideSpoilers = episode <= spoiler && !isTitlePage;
	const isHidden = episode > spoiler && !isNotImplemented;
	const immediateSpoiler = episode == spoiler + 1;
	const isFullscreen = !!document.fullscreenElement;
	const isBlurred = isNotImplemented || isHidden;

	return {
		ui: [
			isTitlePage ?
				generateTitlePage({bbox, lang}) :
				generateTitleBar({bbox, lang, episodeNum, seasonNum}),
			generateLanguageButton({bbox, lang}),
			generateCredits({layout, lang}),
			isFullscreen ?
				generateDisableFullscreenButton({bbox, layout}) :
				generateEnableFullscreenButton({bbox, layout}),
			isNotImplemented ?
				generateNIYPage({bbox, lang}) : "",
			canHideSpoilers ?
				generateHideSpoilersButton({bbox, lang}) : "",
			isHidden ?
				generateShowSpoilersPage({bbox, lang, immediateSpoiler}) : "",
			isHidden ?
				generateShowSpoilersButton({bbox}) : "",
		].join("\n"),
		isBlurred,
	};
};

/**
	Utility function adapted from
	https://stackoverflow.com/questions/23664967/determining-the-svg-viewport-in-global-root-coordinates
*/

// Given an <svg> element, returns an object with the visible bounds
// expressed in local viewBox units, e.g.
// { x:-50, y:-50, width:100, height:100 }
function calculateViewport(svg){ // http://phrogz.net/JS/_ReuseLicense.txt
	let style    = getComputedStyle(svg);
	let owidth   = parseInt(style.width,10);
	let oheight  = parseInt(style.height,10);
	let viewBox  = svg.viewBox.baseVal;
	let width    = viewBox.width;
	let height   = viewBox.height;
	let x        = viewBox.x;
	let y        = viewBox.y;
	let inRatio  = viewBox.width / viewBox.height;
	let outRatio = owidth / oheight;
	if (outRatio <= inRatio) {
		height = width/outRatio;
		let diff = viewBox.height - height;
		y += diff/2;
	} else {
		width = height*outRatio;
	}
	return {x, y, width, height};
}
