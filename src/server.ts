import app from "./app";

const main = () => {
  app.listen(5000, () => {
    console.log(`EventHive is running on port ${5000}`);
  });
};

main();
