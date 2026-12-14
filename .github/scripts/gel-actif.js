// Affiche « oui » si le gel électoral est actif à la date du jour, « non » sinon.
// Les dates viennent de .github/gel-election.json. GEL_DATE permet de tester une autre date (AAAA-MM-JJ).
const fs = require("fs");

const gel = JSON.parse(fs.readFileSync(".github/gel-election.json", "utf8"));
const aujourdhui = process.env.GEL_DATE || new Date().toISOString().slice(0, 10);
const actif = aujourdhui >= gel.debut && aujourdhui <= gel.fin;
console.log(actif ? "oui" : "non");
