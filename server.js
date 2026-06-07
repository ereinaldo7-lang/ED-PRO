const express = require("express");
const app = express();

app.use(express.static(__dirname));

app.listen(3001, () => {
  console.log("Wela Management a correr em http://localhost:3001");
});
