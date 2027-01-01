"use strict";

/* Highest implemented episode */
let maxImplemented = 19;

/* Localized strings */

let job =
    {charlotte: {en: "(police officer)",
                 fr: "(policière)"},
     peter: {en: "(psychologist)",
             fr: "(psychologue)"},
     peter2: {en: "(priest)",
              fr: "(prêtre)"},
     katharina: {en: "(school rector)",
                 fr: "(directrice d’école)"},
     ulrich: {en: "(police officer)",
              fr: "(policier)"},
     hannah: {en: "(massage therapist)",
              fr: "(masseuse)"},
     regina: {en: "(hotel owner)",
              fr: "(propriétaire d’hôtel)"},
     aleksander: {en: "(nuclear plant director)",
                  fr: "(directeur de la centrale)"},
     bernd: {en: "(old director of the nuclear plant)",
             fr: "(ancien directeur de la centrale)"},
     ines: {en: "(nurse)",
            fr: "(infirmière)"},
     claudia: {en: "(new director of the nuclear plant)",
               fr: "(nouvelle directrice de la centrale)"},
     egon: {en: "(police officer)",
            fr: "(policier)"},
     helge: {en: "(guard at the nuclear plant)",
             fr: "(garde à la centrale)"}};

let stranger = {en: "The stranger", fr: "L’étranger"};
let missing = {en: "missing", fr: "disparu"};
let dead = {en: "dead", fr: "mort"};
let deadF = {en: "dead", fr: "morte"};
let inn = {en: "in", fr: "en"};
let familyTree = {en: "Dark Family Tree",
              fr: "Arbre généalogique de Dark"};
let seasonTxt = {en: "Season", fr: "Saison"};
let episodeTxt = {en: "Episode", fr: "épisode"};

let niy = {en: "Not available yet :(", fr: "Pas encore disponible :("};

let copyrightNetflix =  {en: "Images and characters by", fr: "Images et personnages par"};
let copyrightMe = {en: "Design of this page by", fr: "Conception de cette page par"};

let showSpoilersFor = {en: "Show spoilers for", fr: "Afficher les spoilers pour"};
let thisEpisode = {en: {true: "this episode?", false: "this episode and those before?"},
               fr: {true: "cet épisode?", false: "cet épisode et les précédents?"}};

let hideSpoilers = {en: "hide spoilers", fr: "cacher les spoilers"};

let instructions =
    {en:
     ["Welcome to my spoiler-free guide to the characters of the series Dark.",
      "- Next episode: Right arrow key or swipe left",
      "- Previous episode: Left arrow key or swipe right"],
     fr:
     ["Bienvenue sur mon guide sans spoiler des personnages de la série Dark.",
      "- Épisode suivant : Flèche droite du clavier ou swipe à gauche",
      "- Épisode précédent : Flèche gauche du clavier or swipe à droite"]
    };
let instructions2 = {en: "- Error or technical issue:",
                 fr: "- Erreur ou problème technique :"};
let instructions3 = {en: "Contact me",
                 fr: "Contactez-moi"};

let worldJonas, worldMartha, worldOriginal;

/* Main function containing all the spoilers. Generates all the data of the corresponding episode */
function loadEpisode(ep)
{
    worldJonas = {};
    worldMartha = {};
    worldOriginal = {};
    world = worldJonas;

    if (ep <= 0)
        return;
    /* Season 1, episode 1 */

    addCharacter("franziska", ["Franziska Doppler"], "Franziska.jpg", {ax: 2.5, ay: 7});
    addCharacter("charlotte", ["Charlotte Doppler", job.charlotte[lang]], "Charlotte.jpg", {ax: 1.5, ay: 4});
    addCharacter("peter", ["Peter Doppler", job.peter[lang]], "Peter.jpg", {ax: 3.5, ay: 4});
    addCharacter("helge", ["Helge Doppler"], "Helge.jpg", {ax: 2.5, ay: 2});

    addRelation("charlotte", "peter");
    addChild("charlottepeter", "franziska");

    addCharacter("magnus", ["Magnus Nielsen"], "Magnus.jpg", {ax: 5.25, ay: 7});
    addCharacter("martha", ["Martha Nielsen"], "Martha.jpg", {ax: 6.75, ay: 7});
    addCharacter("mikkel", ["Mikkel Nielsen"], "Mikkel.jpg", {ax: 8.25, ay: 7});
    addCharacter("katharina", ["Katharina Nielsen", job.katharina[lang]], "Katharina.jpg", {ax: 5.5, ay: 4});
    addCharacter("ulrich", ["Ulrich Nielsen", job.ulrich[lang]], "Ulrich.jpg", {ax: 8, ay: 4});

    addRelation("ulrich", "katharina");
    addChild("ulrichkatharina", "magnus");
    addChild("ulrichkatharina", "martha");
    addChild("ulrichkatharina", "mikkel");

    addCharacter("mads", ["Mads Nielsen"], {year: 1986, image: "Mads.jpg"}, {ax: 10, ay: 4});
    addCharacter("jana", ["Jana Nielsen"], "Jana.jpg", {ax: 9, ay: 2});

    addChild("jana", "ulrich");
    addChild("jana", "mads");


    addRelation("ulrich", "hannah", {z: 30, dx1: 20, dx2: 20, relationship: "relationship"});

    addCharacter("bartosz", ["Bartosz Tiedemann"], "Bartosz.jpg", {ax: 18.5, ay: 7});
    addCharacter("regina", ["Regina Tiedemann", job.regina[lang]], "Regina.jpg", {ax: 18.5, ay: 4});

    addChild("regina", "bartosz");
    addRelation("martha", "bartosz", {z: 20, dx1: 10, relationship: "relationship"});

    addCharacter("jonas", ["Jonas Kahnwald"], "Jonas.jpg", {ax: 13, ay: 7});
    addCharacter("michael", ["Michael Kahnwald"], "Michael.jpg", {ax: 12, ay: 4});
    addCharacter("hannah", ["Hannah Kahnwald", job.hannah[lang]], "Hannah.jpg", {ax: 14, ay: 4});
    addCharacter("ines", ["Ines Kahnwald"], "Ines.jpg", {ax: 12, ay: 2});

    addRelation("michael", "hannah");
    addChild("michaelhannah", "jonas");

    addRelation("martha", "jonas", {z: 40, dx1: -10, relationship: "broke up"});

    addChild("ines", "michael");

    world.mikkel.images[0].comment = missing[lang];
    world.mads.images[0].comment = missing[lang];
    world.michael.images[0].comment = dead[lang];


    if (ep <= 1)
        return;
    /* Season 1, episode 2 */

    addCharacter("tronte", ["Tronte Nielsen"], "Tronte.jpg", {ax: 10, ay: 2});
    world.jana.ax = 7.5;

    delete world.janaulrich;
    delete world.janamads;

    addRelation("jana", "tronte");
    addChild("janatronte", "ulrich");
    addChild("janatronte", "mads");

    addCharacter("stranger", [stranger[lang]], "TheStranger.jpg", {ax: 20.25, ay: 6.25});

    addCharacter("aleksander", ["Aleksander Tiedemann", job.aleksander[lang]], "Aleksander.jpg", {ax: 20, ay: 4});
    world.regina.ax -= 1.5;

    delete world.reginabartosz;
    addRelation("regina", "aleksander");
    addChild("reginaaleksander", "bartosz");

    world.mikkel.images[0].comment = inn[lang] + " 1986";

    addPhotoBefore("ulrich", "UlrichYoung.jpg");
    addPhotoBefore("katharina", "KatharinaYoung.jpg");


    if (ep <= 2)
        return;
    /* Season 1, episode 3 */

    addPhotoBefore("charlotte", "CharlotteYoung.jpg");
    addPhotoBefore("helge", "HelgeAdult.jpg");
    addCharacter("bernd", ["Bernd Doppler", job.bernd[lang]], {year: 1986, image: "Bernd.jpg"}, {ax: 2.5, ay: 0});

    addPhotoBefore("jana", "JanaAdult.jpg");
    addPhotoBefore("tronte", "TronteAdult.jpg");

    world.ines.ax += 0.5;
    world.ines.names[1] = job.ines[lang];
    addPhotoBefore("ines", "InesYoung.jpg");
    addPhotoBefore("hannah", "HannahYoung.jpg");

    addPhotoBefore("regina", "ReginaYoung.jpg");
    addCharacter("claudia", ["Claudia Tiedemann", job.claudia[lang]], {year: 1986, image: "Claudia.jpg"}, {ax: 17, ay: 2});

    addChild("claudia", "regina");
    addCharacter("egon", ["Egon Tiedemann", job.egon[lang]], {year: 1986, image: "Egon.jpg"}, {ax: 17, ay: 0});


    if (ep <= 3)
        return;
    /* Season 1, episode 4 */

    addCharacter("elisabeth", ["Elisabeth Doppler"], "Elisabeth.jpg", {ax: 1.5, ay: 7});
    world.charlotte.children = ["franziska", "elisabeth"];
    world.peter.children = ["franziska", "elisabeth"];
    world.franziska.ax += 1;
    addChild("charlottepeter", "elisabeth");

    addChild("helge", "peter");

    addRelation("magnus", "franziska", {relationship: "relationship"});


    if (ep <= 4)
        return;
    /* Season 1, episode 5 */

    addCharacter("noah", ["Noah"], "Noah.jpg", {ax: 15.5, ay: 6.25});

    world.ulrichhannah.relationship = "broke up";
    world.ulrichhannah.z = 20;
    world.ulrichhannah.dx1 = 20;
    world.ulrichhannah.dx2 = -20;

    delete world.michael;
    delete world.inesmichael;
    delete world.michaelhannah;
    delete world.michaelhannahjonas;

    addPhotoAfter("mikkel", {year: 2019, image: "Michael.jpg"});
    world.mikkel.names = ["Mikkel Nielsen", "Michael Kahnwald"];
    world.mikkel.ay -= 0.80;
    world.mikkel.ax += 2.75;
    world.mikkel.images[1].comment = dead[lang];
    world.mikkel.images[0].year = 1986;

    world.jonas.ax = 12.5;
    world.jonas.ay += 1.20;
    world.marthajonas.z = 20;
    world.martha.ax += 1;

    addRelation("mikkel", "hannah");
    addChild("mikkelhannah", "jonas");
    addChild("ines", "mikkel", {dy: 240, dx: 10});
    world.ulrichkatharinamikkel.dx = -10;


    if (ep <= 5)
        return;
    /* Season 1, episode 6 */

    world.mads.images[0].comment = dead[lang];
    world.jonas.images[0].comment = inn[lang] + " 1986";

    addRelation("tronte", "claudia", {dx1: 20, dx2: -20, relationship: "broke up"});


    if (ep <= 6)
        return;
    /* Season 1, episode 7 */

    world.helge.names[1] = job.helge[lang];
    addPhotoBefore("helge", {year: 1953, image: "HelgeYoung.jpg"});

    delete world.jonas.images[0].comment;


    if (ep <= 7)
        return;
    /* Season 1, episode 8 */

    addCharacter("greta", ["Greta Doppler"], {year: 1953, image: "Greta.jpg"}, {ax: 1, ay: 0});
    addPhotoBefore("bernd", {year: 1953, image: "BerndAdult.jpg"});
    world.bernd.ax += 1.5;
    addRelation("greta", "bernd");
    addChild("gretabernd", "helge");

    addCharacter("agnes", ["Agnes Nielsen"], {year: 1953, image: "Agnes.jpg"}, {ax: 10, ay: 0});
    addChild("agnes", "tronte");
    addPhotoBefore("tronte", {year: 1953, image: "TronteYoung.jpg"});
    world.jana.ax -= 0.5;
    world.ines.ax += 0.5;

    addPhotoBefore("egon", {year: 1953, image: "EgonAdult.jpg"});
    addPhotoBefore("claudia", {year: 1953, image: "ClaudiaYoung.jpg"});
    addCharacter("doris", ["Doris Tiedemann"], {year: 1953, image: "Doris.jpg"}, {ax: 16, ay: 0});
    addRelation("doris", "egon");
    addChild("dorisegon", "claudia");
    world.egon.ax += 1;

    addCharacter("tannhaus", ["H.G. Tannhaus"], {year: 1986, image: "HGTannhaus.jpg"}, {ax: 13.5, ay: 0});
    addPhotoBefore("tannhaus", {year: 1953, image: "HGTannhausAdult.jpg"});

    world.ulrich.images[1].comment = inn[lang] + " 1953";

    world.inesmikkel.dx1 = -30;


    if (ep <= 8)
        return;
    /* Season 1, episode 9 */

    addPhotoBefore("aleksander", {year: 1986, image: "AleksanderYoung.jpg"});
    world.aleksander.names[0] = "Boris Niewald";
    world.aleksander.names[2] = world.aleksander.names[1];
    world.aleksander.names[1] = "Aleksander Tiedemann (Köhler)";

    addPhotoAfter("claudia", {year: 2019, image: "ClaudiaOld.jpg"});


    if (ep <= 9)
        return;
    /* Season 1, episode 10 */

    world.helge.images[2].comment = dead[lang];
    world.jonas.images[0].comment = inn[lang] + " 2052";
    addPhotoAfter("jonas", {year: 2019, image: "TheStranger.jpg"});
    delete world.stranger;


    if (ep <= 10)
        return;
    /* Season 2, episode 1 */

    world.marthabartosz.relationship = "broke up";

    addPhotoBefore("noah", {year: 1920, image: "NoahYoung.jpg"});
    world.noah.images[1].year = 1953;

    addCharacter("adam", ["Adam"], {year: 1920, image: "Adam.jpg"}, {ax: 20.25, ay: 1});

    addPhotoAfter("elisabeth", {year: 2052, image: "ElisabethAdult.jpg"});

    world.greta.names[0] = "Greta Doppler";
    world.doris.names[0] = "Doris Tiedemann";

    world.ulrich.images[1].comment = inn[lang] + " 1954";
    world.mikkel.images[0].comment = inn[lang] + " 1987";
    world.jonas.images[0].comment = inn[lang] + " 2053";

    world.regina.images[1].image = "Regina2.jpg";


    if (ep <= 11)
        return;
    /* Season 2, episode 2 */

    world.tronteclaudia.dx1 = 120;

    addPhotoAfter("ulrich", {year: 1986, image: "UlrichOld.jpg"});
    world.ulrich.images[2].comment = inn[lang] + " 1987";
    world.ulrich.images[1].year = 1953;
    world.ulrich.ax += 0.5;
    world.mads.ax += 1;

    world.regina.images[0].image = "ReginaYoung2.jpg";


    if (ep <= 12)
        return;
    /* Season 2, episode 3 */

    addRelation("doris", "agnes", {dx1: -20, dx2: 20, relationship: "relationship"});

    world.noah.ay = 0;
    world.noah.ax = 7.25;
    addSiblings("agnes", "noah");

    world.claudia.images[2].comment = deadF[lang];


    if (ep <= 13)
        return;
    /* Season 2, episode 4 */

    world.jonas.images[0].comment = inn[lang] + " 1921";

    addPhotoBefore("agnes", {year: 1920, image: "AgnesYoung.jpg"});

    delete world.adam;
    addPhotoAfter("jonas", {year: 1920, image: "Adam.jpg"});
    world.jonas.names[1] = "Adam";


    if (ep <= 14)
        return;
    /* Season 2, episode 5 */

    addChild("noah", "charlotte", {dy: 230, showFirst: true});


    if (ep <= 15)
        return;
    /* Season 2, episode 6 */

    world.jonas.images[0].comment = "";

    addPhotoAfter("magnus", {year: 1920, image: "MagnusAdult.jpg"});
    addPhotoAfter("franziska", {year: 1920, image: "FranziskaAdult.jpg"});

    world.franziska.ax += 0.5;
    world.magnus.ax += 1.25;
    world.martha.ax += 1;


    if (ep <= 16)
        return;
    /* Season 2, episode 7 */

    world.hannah.images[1].comment = inn[lang] + " 1954";
    world.hannah.images[1].year = 1953;
    world.egon.images[1].comment = dead[lang];


    if (ep <= 17)
        return;
    /* Season 2, episode 8 */

    addRelation("noah", "elisabeth", {z: 40, dx1: 0, showFirst: true});
    delete world.noahcharlotte;
    addChild("noahelisabeth", "charlotte", {dx: -125, dxx:0, showFirst: true});

    world.noah.images[1].comment = dead[lang];
    world.martha.images[0].comment = deadF[lang];
    world.claudia.images[1].comment = inn[lang] + " 2020";

    addPhotoAfter("martha", {year: 2019, image: "MarthaOther.jpg", otherworld: true});


    if (ep <= 18)
        return;
    /* Season 3, episode 1 */

    world.bernd.images[1].comment = dead[lang];
    world.jonas.images[1].comment = inn[lang] + " 1888";
    world.martha.images[1].comment = inn[lang] + " 1888";

    addCharacter("unknown", ["The Unknown"], {year: 2019, image: "Adam.jpg"}, {ax: 16, ay: 6.25});
    addPhotoAfter("unknown", {year: 2019, image: "Adam.jpg"});
    addPhotoAfter("unknown", {year: 2019, image: "Adam.jpg"});


    world = worldMartha;

    addCharacter("franziska", ["Franziska Doppler"], "Franziska.jpg", {ax: 1.5, ay: 7});
    addCharacter("elisabeth", ["Elisabeth Doppler"], "Elisabeth.jpg", {ax: 4, ay: 7});
    addCharacter("magnus", ["Magnus Nielsen"], "Magnus.jpg", {ax: 6.5, ay: 7});
    addCharacter("martha", ["Martha Nielsen"], "MarthaOther.jpg", {ax: 8.75, ay: 7});
    addCharacter("mikkel", ["Mikkel Nielsen"], "Mikkel.jpg", {ax: 11, ay: 7});
    addCharacter("bartosz", ["Bartosz Tiedemann"], "Bartosz.jpg", {ax: 18.5, ay: 7});

    addCharacter("ulrich", ["Ulrich Nielsen"], "Ulrich.jpg", {ax: 11, ay: 4});
    addCharacter("katharina", ["Katharina Nielsen"], "Katharina.jpg", {ax: 5.5, ay: 4});
    addCharacter("hannah", ["Hannah Kahnwald"], "Hannah.jpg", {ax: 14, ay: 4});

    addCharacter("charlotte", ["Charlotte Doppler", job.charlotte[lang]], "Charlotte.jpg", {ax: 3.5, ay: 4});
    addCharacter("peter", ["Peter Doppler", job.peter2[lang]], "Peter.jpg", {ax: 1.5, ay: 4});
    addCharacter("helge", ["Helge Doppler"], "Helge.jpg", {ax: 2.5, ay: 2});

    addRelation("ulrich", "katharina", {relationship: "broke up", dx1: -20});
    addRelation("ulrich", "hannah", {dx1: 20});
    addRelation("ulrich", "charlotte", {relationship: "relationship", dx2: 20});
    addRelation("charlotte", "peter");
    addChild("charlottepeter", "franziska");
    addChild("charlottepeter", "elisabeth");
    addChild("ulrichkatharina", "magnus");
    addChild("ulrichkatharina", "martha");
    addChild("ulrichkatharina", "mikkel");

    // Franziska, Elizabeth
    // Magnus
    // Martha
    // Mikkel
    // Bartosz
    // Ulrich
    // Katharina
    // Hannah

    // Charlotte
    // Helge
    // Peter
    // Regina already dead

    world = worldJonas;

    if (ep <= 19)
        return;
    /* Season 3, episode 2 */


    if (ep <= 20)
        return;
    /* Season 3, episode 3 */


    if (ep <= 21)
        return;
    /* Season 3, episode 4 */


    if (ep <= 22)
        return;
    /* Season 3, episode 5 */


    if (ep <= 23)
        return;
    /* Season 3, episode 6 */


    if (ep <= 24)
        return;
    /* Season 3, episode 7 */


    if (ep <= 25)
        return;
    /* Season 3, episode 8 */
}
