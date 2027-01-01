/* On page load, we get the current language/episode/spoiler level from local
   storage (or from the URL) and draw the page */

"use strict";

let lang;
let episodeOverall;
let spoilerLevel;

let svgCode = "";
let uiCode = "";

window.onload = function ()
{
    let queryString = window.location.search;
    let urlParams = new URLSearchParams(queryString);

    lang           = urlParams.get("hl") || localStorage.getItem('lang') || "fr";
    episodeOverall = urlParams.get("ep") || parseInt(localStorage.getItem('episode'), 10) || 0;
    spoilerLevel   = urlParams.get("sp") || parseInt(localStorage.getItem('spoiler'), 10) || 0;

    if (lang !== "fr" && lang !== "en")
        lang = "en";

    if (episodeOverall < 0)
        episodeOverall = 0;
    if (episodeOverall > 26)
        episodeOverall = 26;

    if (spoilerLevel < 0)
        spoilerLevel = 0;
    if (spoilerLevel > 26)
        spoilerLevel = 26;

    redrawPage();
}

window.onresize = redrawPage;


/* Event listeners and swipe support */

function keyDown(e)
{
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
}

let touchX = 0;
let touchY = 0;
let startTime = 0;

function touchStart(e)
{
    touchX = e.changedTouches[0].screenX;
    touchY = e.changedTouches[0].screenY;
    startTime = new Date().getTime();
}

function touchEnd(e)
{
    let dx = e.changedTouches[0].screenX - touchX;
    let dy = e.changedTouches[0].screenY - touchY;
    let dtime = new Date().getTime() - startTime;

    if (dtime >= 1000 || Math.abs(dy) >= 50 || Math.abs(dx) <= 50)
        return;

    if (dx < 0)
        nextEpisode();
    else
        previousEpisode();
}


/* Functions to change the current page */

function showSpoiler()
{
    spoilerLevel = episodeOverall;
    localStorage.setItem('spoiler', spoilerLevel);
    redrawPage();
}

function hideSpoiler()
{
    spoilerLevel = episodeOverall - 1;
    localStorage.setItem('spoiler', spoilerLevel);
    redrawPage();
}

function nextEpisode()
{
    if (episodeOverall < 26) {
        episodeOverall++;
        localStorage.setItem('episode', episodeOverall);
        redrawPage();
    }
}

function previousEpisode()
{
    if (episodeOverall >= 1) {
        episodeOverall--;
        localStorage.setItem('episode', episodeOverall);
        redrawPage();
    }
}

let worldIndex = 1;
let world;

function worldDown()
{
    worldIndex = Math.min(worldIndex + 1, 2);
    redrawPage();
}

function worldUp()
{
    worldIndex = Math.max(worldIndex - 1, 0);
    redrawPage();
}

function enableFullscreen()
{
    document.body.requestFullscreen().catch(() => {});
    screen.orientation.lock("landscape").catch(() => {});
}

function disableFullscreen()
{
    document.exitFullscreen().catch(() => {});
}

function changeLanguage()
{
    if (lang === "fr")
        lang = "en";
    else
        lang = "fr";

    localStorage.setItem('lang', lang);
    redrawPage();
}


/* Magnifying and reducing */

let layout = {};

function magnify(e, obj)
{
    /* We prevent reducing due to clicking on the document */
    e.stopPropagation();

    /* If we clicked on the magnified character, we reduce it */
    if (obj.getAttribute("id") == "magnified") {
        reduce();
        return;
    }

    /* We reduce the (potential) other magnified character */
    reduce();

    /* No enlarging if this episode is unlocked */
    if (episodeOverall > spoilerLevel)
        return;

    /* We compute whether it is out of bounds */
    let bboxOld = obj.getBBox();
    let bbox = {x: bboxOld.x - bboxOld.width, y: bboxOld.y - bboxOld.height,
                width: 3 * bboxOld.width, height: 3 * bboxOld.height};
    let xTranslation = bbox.x < layout.left ? layout.left - bbox.x :
        (bbox.x + bbox.width > layout.right ? layout.right - bbox.x - bbox.width : 0);
    let yTranslation = bbox.y < layout.top ? layout.top - bbox.y :
        (bbox.y + bbox.height > layout.bottom ? layout.bottom - bbox.y - bbox.height : 0);

    /* We magnify it and translate it to put it in view */
    obj.style.transform = `translate(${xTranslation}px, ${yTranslation}px) scale(3)`;

    /* z-index hack */
    obj.setAttribute("id", "magnified");
}

function reduce()
{
    let magnified = document.getElementById("magnified");

    if (magnified) {
        magnified.style.transform = "";
        magnified.removeAttribute("id");
    }
}


/* Main function that redraws the whole page */

function redrawPage()
{
    let season = 1;
    let episode = episodeOverall;
    if (episodeOverall > 18) {
        season = 3;
        episode = episodeOverall - 18;
    } else if (episodeOverall > 10) {
        season = 2;
        episode = episodeOverall - 10;
    };

    document.title = familyTree[lang];
    document.documentElement.lang = lang;

    /* We load either
       - the current episode if it is unlocked
       - the last unlocked episode
       - episode 1 if no episode has been unlocked yet (it will be blurred anyway)
    */
    loadEpisode(episodeOverall <= spoilerLevel ? episodeOverall : (spoilerLevel || 1));
    switch (worldIndex) {
    case 0: world = worldOriginal; break;
    case 1: world = worldJonas; break;
    case 2: world = worldMartha; break;
    }
    initSVG(season, episode);
    computePositions();
    generateSVG();
}


/* Utility functions when adding new data */

function addCharacter(label, names, image, position)
{
    if (typeof(image) === "string")
        image = {year: 2019, image: image};

    world[label] = {type: "character", names: names, images: [image]};
    Object.assign(world[label], position);
}

function addRelation(label1, label2, d = {})
{
    world[label1+label2] = {type: "relation", label1: label1, label2: label2, z: d.z || 20, dx1: d.dx1 || 0,
                           dx2: d.dx2 || 0, relationship: d.relationship || "married",
                           showFirst: d.showFirst || false};
}

function addChild(parents, child, d = {})
{
    world[parents+child] = {type: "child", parents: parents, child: child, dy: d.dy || 20, dx: d.dx || 0,
                           showFirst: d.showFirst || false, dxx: d.dxx};
}

function addSiblings(label1, label2)
{
    world[label1+label2] = {type: "siblings", label1: label1, label2: label2};
}

function addPhotoBefore(label, image)
{
    if (typeof(image) === "string")
        image = {year: 1986, image: image};

    world[label].images.unshift(image);
}

function addPhotoAfter(label, image)
{
    if (typeof(image) === "string")
        image = {year: 1986, image: image};

    world[label].images.push(image);
}


/* Set up the UI and prepare the SVG */

function initSVG(season, episode)
{
    /* Set the viewBox (constant for now, may change for season 3) */
    document.getElementById("tree").setAttribute("viewBox", `0 -190 2150 1140`);

    /* Set up the bounds of the SVG */
    let bbox = calculateViewport(document.getElementById("tree"));
    layout.left = bbox.x + 25;
    layout.right = bbox.width + bbox.x - 25;
    layout.top = bbox.y + 25;
    layout.bottom = bbox.height + bbox.y - 25;
    layout.hFactor = bbox.width/2150 * 100;

    /* Repeated background image */
    svgCode = `<image href="photos/background${season}.jpg" x="0" y="-190" width="${bbox.width/3}"
                      height="1140" preserveAspectRatio="none" filter="url(#backgroundBlur)"/>`
        +     `<image href="photos/background${season}.jpg" x="${bbox.width/3}" y="-190" width="${bbox.width/3}"
                      height="1140" preserveAspectRatio="none" filter="url(#backgroundBlur)"/>`
        +     `<image href="photos/background${season}.jpg" x="${2*bbox.width/3}" y="-190" width="${bbox.width/3}"
                      height="1140" preserveAspectRatio="none" filter="url(#backgroundBlur)"/>`;

    if (episodeOverall >= 1) {
        /* Titlebar */
        uiCode = `<text x="${bbox.width/2}" y="-140" font-size="40" class="title">
                    ${familyTree[lang]} : ${seasonTxt[lang]} ${season}, ${episodeTxt[lang]} ${episode}
                  </text>`;
    }
    else {
        /* Background image for the main page */
        uiCode = `<image href="photos/background.jpg" x="0" y="-190" width="${bbox.width}"
                         height="1140" preserveAspectRatio="none" filter="url(#background)"/>`;

        /* Titlebar of the main page */
        uiCode += `<text x="${bbox.width/2}" y="-120" font-size="80" class="title">${familyTree[lang]}</text>`

        /* Instructions */
        uiCode += `<text y="160" font-size="40" class="instructions">`
        for (const line of instructions[lang])
            uiCode += `<tspan x="150" dy="90">${line}</tspan>`;
        uiCode += `<tspan x="150" dy="90">${instructions2[lang]} <a href="mailto:guillaume.brunerie@gmail.com">${instructions3[lang]}</a>
                   </tspan>`;
        uiCode += `</text>`
    }

    /* Language change button */
    uiCode +=
        `<a href="#" onclick="changeLanguage();"><image href="photos/${(lang == "en") ? "fr" : "en"}.png"
            x="${bbox.width - 75}" y="-165" width="50" height="50"/></a>`

    /* Netflix credits */
    uiCode +=
        `<text x="${layout.right}" y="910" class="copyright">
           ${copyrightNetflix[lang]} <a href="https://www.netflix.com/title/80100172">Netflix</a>
         </text>`

    /* Personal credits */
    uiCode +=
        `<text x="${layout.right}" y="930" class="copyright">
          ${copyrightMe[lang]} <a href="https://guillaumebrunerie.github.io">Guillaume Brunerie</a>
         </text>`;

    /* Fullscreen button */

    /* Display the button bigger in portait mode */
    let scaling = "";
    if (bbox.height > bbox.width)
        scaling = `transform="translate(${-2*layout.right - 10} ${-2*850 + 25}) scale(3)"`

    if (document.fullscreenElement == null)
        uiCode +=
          `<g ${scaling}><g class="button" onclick="enableFullscreen()">
             <rect x="${layout.right - 52}" y="800" width="54" height="49" stroke="black" stroke-width="2" rx="5" fill="darkgrey"/>
             <path d="M ${layout.right - 25} 827 m -10   5 l -10  10 v -10 M ${layout.right - 25} 827 m -10   5 l -10  10 h  10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
             <path d="M ${layout.right - 25} 827 m  10   5 l  10  10 v -10 M ${layout.right - 25} 827 m  10   5 l  10  10 h -10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
             <path d="M ${layout.right - 25} 827 m  10 -10 l  10 -10 v  10 M ${layout.right - 25} 827 m  10 -10 l  10 -10 h -10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
             <path d="M ${layout.right - 25} 827 m -10 -10 l -10 -10 v  10 M ${layout.right - 25} 827 m -10 -10 l -10 -10 h  10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
           </g></g>`;
    else
        uiCode +=
          `<g class="button" onclick="disableFullscreen()">
             <rect x="${layout.right - 52}" y="800" width="54" height="49" stroke="black" stroke-width="2" rx="5" fill="darkgrey"/>
             <path d="M ${layout.right - 25} 827 m -20  15 l  10 -10 v  10 M ${layout.right - 25} 827 m -20  15 l  10 -10 h -10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
             <path d="M ${layout.right - 25} 827 m  20  15 l -10 -10 v  10 M ${layout.right - 25} 827 m  20  15 l -10 -10 h  10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
             <path d="M ${layout.right - 25} 827 m  20 -20 l -10  10 v -10 M ${layout.right - 25} 827 m  20 -20 l -10  10 h  10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
             <path d="M ${layout.right - 25} 827 m -20 -20 l  10  10 v -10 M ${layout.right - 25} 827 m -20 -20 l  10  10 h -10" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
           </g>`;

    /* Button to hide spoilers */
    if (episodeOverall <= spoilerLevel && episodeOverall >= 1)
        uiCode += `<a href="#" onclick="hideSpoiler();"><text x="${bbox.width - 125}" y="-140" font-size="20"
                      class="title" style="text-anchor:end">(${hideSpoilers[lang]})</text></a>`;

    /* Cancel blur effect if present */
    document.getElementById("treeContents").classList.add("enabled");

    /* "Not implemented yet" page */
    if (episodeOverall > maxImplemented) {
        document.getElementById("treeContents").classList.remove("enabled");
        uiCode +=
            `<text x="${bbox.width/2}" y="400" font-size="80" class="title" style="stroke-width:5px">
               ${niy[lang]}
             </text>`;
        return;
    }

    /* "Show spoilers" page */
    if (episodeOverall > spoilerLevel) {
        document.getElementById("treeContents").classList.remove("enabled");

        let immediateSpoiler = (episodeOverall == spoilerLevel + 1);
        uiCode +=
            `<text x="${bbox.width/2}" y="150" font-size="80" class="title" style="stroke-width:5px">
               ${showSpoilersFor[lang]}
             </text>
             <text x="${bbox.width/2}" y="250" font-size="80" class="title" style="stroke-width:5px">
               ${thisEpisode[lang][immediateSpoiler]}
             </text>`;

        /* Eye button */
        uiCode +=
            `<g class="button" onclick="showSpoiler();">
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
             </g>`
    }
}


/* Compute the exact position of every element */

function computePosition(label)
{
    let d = world[label];

    /* Return early if the position has already been computed */
    if (d.x !== undefined)
        return;

    if (d.type === "character") {
        /* Compute the height */
        d.bottomHeight = 10 + 20 * d.names.length;

        /* Compute the actual position */
        d.x = d.ax * layout.hFactor;
        d.y = d.ay * 100;

    } else if (d.type === "relation") {
        /* Compute the position of the parent nodes, and then all the other required data */
        computePosition(d.label1);
        computePosition(d.label2);

        d.x1 = world[d.label1].x + d.dx1;
        d.x2 = world[d.label2].x + d.dx2;
        d.y1 = world[d.label1].y + 50 + world[d.label1].bottomHeight;
        d.y2 = world[d.label2].y + 50 + world[d.label2].bottomHeight;
        d.yM = Math.max(d.y1, d.y2) + d.z;

        d.x = (d.x1 + d.x2)/2;
    } else if (d.type === "child") {
        /* Compute the position of the parent nodes, and then all the other required data */
        computePosition(d.parents);
        computePosition(d.child);

        d.x1 = world[d.parents].x + (d.dx1 || 0);
        d.y1 = world[d.parents].yM || world[d.parents].y + 50 + world[d.parents].bottomHeight;
        d.x2 = world[d.child].x + d.dx;
        d.y2 = world[d.child].y - 60;

        if (d.dxx !== undefined)
            d.x3 = world[d.child].x + d.dxx;
    } else if (d.type === "siblings") {
        /* Compute the position of the parent nodes, and then all the other required data */
        computePosition(d.label1);
        computePosition(d.label2);

        d.x1 = world[d.label1].x;
        d.x2 = world[d.label2].x;
        d.y1 = world[d.label1].y - 60;
        d.y2 = world[d.label2].y - 50;
    }
}

function computePositions()
{
    for (let label in world)
        computePosition(label);
}


/* Generate the main tree, from the already computed positions */

function generateSVG()
{
    for (let label in world)
        if (world[label].showFirst)
            displayElement(world[label]);

    for (let label in world)
        if (!world[label].showFirst)
            displayElement(world[label]);

    document.querySelector("#treeContents").innerHTML = svgCode;
    document.querySelector("#treeUI").innerHTML = uiCode;

    /* Adapt the sizes of comment boxes */
    for (const element of document.getElementsByClassName("comment")) {
        let bbox = element.getBBox();
        let rectangle = document.getElementById("R" + element.id.substring(1));
        rectangle.setAttribute("width", bbox.width + 10);
        rectangle.setAttribute("x", bbox.x - 5);
    }
}

function displayElement(d)
{
    if (d.type === "relation")
        displayRelation(d.x1, d.x2, d.y1, d.y2, d.yM, d.relationship);
    else if (d.type === "child")
        displayChild(d.x1, d.x2, d.y1, d.y2, d.dy, d.x3);
    else if (d.type === "siblings")
        displaySiblings(d.x1, d.x2, d.y1, d.y2);
    else if (d.type === "character")
        displayPerson(d.x, d.y, d.names, d.images);
}


/* Generate the SVG code for a character, with its images and names */

const dasharrays = {
    2085: "20 3",
    2052: "9 3",
    2019: "",
    1986: "6",
    1953: "3 9",
    1920: "3 19"
};

function displayPerson(x, y, names, images)
{
    svgCode += `<g class="button" onclick="magnify(arguments[0], this)">`;

    /* Background rectangle */
    svgCode += `<rect x="${x - images.length * 53 - 1}" y="${y - 54}" width="${106 * images.length + 2}"
                      height="${108}" fill="black" rx="6"/>`;

    for (let i in images) {
        /* The image itself */
        let currentX = x - images.length * 53 + i * 106 + 3;
        svgCode += `<image x="${currentX}" y="${y - 50}" width="100" height="100" preserveAspectRatio="none"
                          href="photos/${images[i].image}"/>`;

        /* The border of the image */

        let color = "lightgrey";
        if (images[i].otherworld)
            color = "purple";

        let da = dasharrays[images[i].year];

        svgCode += `<rect x="${currentX}" y="${y - 50}" width="100" height="100" rx="3" stroke-dasharray="${da}"
                         fill="none" stroke-width="3" stroke="${color}"/>`;

        /* The comment, if there is one */
        if (images[i].comment) {
            let commentColor = "purple";
            if (images[i].comment === missing[lang])
                commentColor = "red";
            if (images[i].comment === dead[lang] || images[i].comment === deadF[lang])
                commentColor = "darkred";
            if (images[i].comment === inn[lang] + " 1921")
                commentColor = "black";
            if (images[i].comment === inn[lang] + " 1953")
                commentColor = "darkcyan";
            if (images[i].comment === inn[lang] + " 1954")
                commentColor = "darkcyan";
            if (images[i].comment === inn[lang] + " 1986")
                commentColor = "blue";
            if (images[i].comment === inn[lang] + " 1987")
                commentColor = "blue";
            if (images[i].comment === inn[lang] + " 2052")
                commentColor = "green";
            if (images[i].comment === inn[lang] + " 2053")
                commentColor = "green";

            svgCode += `<rect x="${currentX - 30 + 50}" y="${y + 28}" width="60" height="18" rx="5"
                              stroke-width="2" stroke="${commentColor}" fill="darkgrey"
                              id="${"R" + Math.round(x) + "_" + Math.round(y) + "_" + i}"/>`;
            svgCode += `<text x="${currentX + 50}" y="${y + 37}" font-size="12" class="comment"
                              id="${"T" + Math.round(x) + "_" + Math.round(y) + "_" + i}">
                          ${images[i].comment}
                        </text>`;
        }
    }

    /* The names */
    for (let i in names) {
        svgCode += `<text x="${x}" y="${y + 70 + 20 * i}" class="name">${names[i]}</text>`;
    }

    svgCode += `</g>`;
}

function displayRelation(x1, x2, y1, y2, yM, relationship)
{
    let dasharray = "";
    let w = 2;
    if (relationship === "married")
        w = 3;
    if (relationship === "relationship")
        dasharray = `stroke-dasharray="7 3"`;
    if (relationship === "broke up")
        dasharray = `stroke-dasharray="2 8"`;

    svgCode += `<path d="M ${x1} ${y1} V ${yM} H ${x2} V ${y2}"
                       stroke="lightgrey" stroke-width="${w}" fill="none" ${dasharray}></path>`;
}

function displaySiblings(x1, x2, y1, y2)
{
    svgCode += `<path d="M ${x1} ${y1} v -20 H ${x2} v 20"
                      stroke="lightgrey" stroke-width="3" fill="none"></path>`;
}

function displayChild(x1, x2, y1, y2, dy, x3)
{
    if (x3 != undefined)
        svgCode += `<path d="M ${x1} ${y1} v ${dy} H ${x2} V ${y2 - 20} H ${x3} v 20"
                          stroke="lightgrey" stroke-width="3" fill="none"/>`;

    svgCode += `<path d="M ${x1} ${y1} v ${dy} H ${x2} V ${y2}" stroke="lightgrey" stroke-width="3" fill="none"/>`;
}


/* Utility function taken from
   https://stackoverflow.com/questions/23664967/determining-the-svg-viewport-in-global-root-coordinates */

// Given an <svg> element, returns an object with the visible bounds
// expressed in local viewBox units, e.g.
// { x:-50, y:-50, width:100, height:100 }
function calculateViewport(svg){ // http://phrogz.net/JS/_ReuseLicense.txt
    let style    = getComputedStyle(svg);
    let owidth   = parseInt(style.width,10);
    let oheight  = parseInt(style.height,10);
    let viewBox  = svg.viewBox.baseVal;
    let width    = viewBox && viewBox.width  || owidth;
    let height   = viewBox && viewBox.height || oheight;
    let x        = viewBox ? viewBox.x : 0;
    let y        = viewBox ? viewBox.y : 0;
    let inRatio  = viewBox.width / viewBox.height;
    let outRatio = owidth / oheight;
    if (outRatio <= inRatio){
        height = width/outRatio;
        let diff = viewBox.height - height;
        y += diff/2;
    }
    return {x, y, width, height};
}
