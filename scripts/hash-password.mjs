// Génère le hash du mot de passe admin. Usage : npm run hash-password -- "MonMotDePasse"
import bcrypt from "bcryptjs";

const pwd = process.argv[2];
if (!pwd || pwd.length < 10) {
  console.error("Donne un mot de passe d'au moins 10 caractères.");
  process.exit(1);
}
const hash = bcrypt.hashSync(pwd, 12);
// Encodé en base64 pour éviter les soucis avec les « $ » dans les variables d'environnement.
console.log("ADMIN_PASSWORD_HASH=" + Buffer.from(hash).toString("base64"));
