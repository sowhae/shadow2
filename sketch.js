let gameState = 0; // 0=start, 1=sauce choice, 2=cheese, 3=toppings

// Images
let baseImg;
let greensImg, redsImg;
let gsauceImg, rsauceImg;
let cheezeImg;
let gpizzaImg, rpizzaImg;
let mushImg, pepImg, basilImg, oliveImg, pineImg;

// Current selections
let selectedSauce = null; // 'green' or 'red'
let currentPizza = null;

// Toppings on pizza
let toppings = [];

// Dragging
let draggedTopping = null;
let draggedCheese = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

// Ingredient buttons
let ingredients = [];

function preload() {
  baseImg = loadImage('images/base.PNG');
  greensImg = loadImage('images/greens.PNG');
  redsImg = loadImage('images/reds.PNG');
  gsauceImg = loadImage('images/gsauce.PNG');
  rsauceImg = loadImage('images/rsauce.PNG');
  cheezeImg = loadImage('images/cheeze.PNG');
  gpizzaImg = loadImage('images/gpizza.PNG');
  rpizzaImg = loadImage('images/rpizza.PNG');
  mushImg = loadImage('images/mush.PNG');
  pepImg = loadImage('images/pep.PNG');
  basilImg = loadImage('images/basil.PNG');
  oliveImg = loadImage('images/olive.PNG');
  pineImg = loadImage('images/pine.PNG');
}

function setup() {
  createCanvas(1400, 850);
  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  // Setup ingredient buttons - 3 on left, 2 on right
  let leftIngredients = [mushImg, pepImg, basilImg];
  let rightIngredients = [oliveImg, pineImg];
  let leftNames = ['mush', 'pep', 'basil'];
  let rightNames = ['olive', 'pine'];

  // Left side ingredients
  for (let i = 0; i < leftIngredients.length; i++) {
    ingredients.push({
      img: leftIngredients[i],
      name: leftNames[i],
      x: 120,
      y: 200 + i * 220,
      size: 200
    });
  }

  // Right side ingredients
  for (let i = 0; i < rightIngredients.length; i++) {
    ingredients.push({
      img: rightIngredients[i],
      name: rightNames[i],
      x: width - 120,
      y: 250 + i * 280,
      size: 200
    });
  }
}

function draw() {
  background(250, 240, 220); // Solid background

  if (gameState === 0) {
    drawStartScreen();
  } else if (gameState === 1) {
    drawSauceChoice();
  } else if (gameState === 2) {
    drawCheeseScreen();
  } else if (gameState === 3) {
    drawToppingScreen();
  }
}

function drawStartScreen() {
  image(baseImg, width / 2, height / 2, 900, 900);

  // Title
  fill(255, 100, 50);
  stroke(255);
  strokeWeight(8);
  textSize(120);
  textStyle(BOLD);
  text('PIZZA MAKER', width / 2, 140);

  // Start button
  let btnX = width / 2;
  let btnY = height / 2 + 180;
  let btnW = 380;
  let btnH = 100;

  if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
    fill(120, 220, 120);
  } else {
    fill(80, 180, 80);
  }

  stroke(255);
  strokeWeight(5);
  rect(btnX - btnW/2, btnY - btnH/2, btnW, btnH, 20);

  fill(255);
  noStroke();
  textSize(56);
  textStyle(BOLD);
  text('START', btnX, btnY);
}

function drawSauceChoice() {
  // Title
  fill(50);
  stroke(255);
  strokeWeight(6);
  textSize(90);
  textStyle(BOLD);
  text('Choose Your Sauce', width / 2, 80);

  // Greens sauce - BIGGER
  let greenX = width / 3;
  let greenY = height / 2 + 20;
  image(greensImg, greenX, greenY, 500, 500);

  // Reds sauce - BIGGER
  let redX = 2 * width / 3;
  let redY = height / 2 + 20;
  image(redsImg, redX, redY, 500, 500);
}

function drawCheeseScreen() {
  // Sauce - BIGGER
  let sauceImg = selectedSauce === 'green' ? gsauceImg : rsauceImg;
  image(sauceImg, width / 2, height / 2 - 20, 600, 600);

  // Title
  fill(255, 180, 0);
  stroke(255);
  strokeWeight(6);
  textSize(90);
  textStyle(BOLD);
  text('Drag Cheese to Pizza!', width / 2, 60);

  // Cheese - draggable
  if (!draggedCheese) {
    let cheeseX = width / 2;
    let cheeseY = height - 130;
    image(cheezeImg, cheeseX, cheeseY, 350, 350);
  } else {
    // Show cheese being dragged
    image(cheezeImg, mouseX, mouseY, 350, 350);
  }
}

function drawToppingScreen() {
  // Pizza - MUCH BIGGER
  let pizzaImg = selectedSauce === 'green' ? gpizzaImg : rpizzaImg;
  image(pizzaImg, width / 2, height / 2, 800, 800);

  // Draw placed toppings
  for (let t of toppings) {
    image(t.img, t.x, t.y, t.size, t.size);
  }

  // Draw ingredient buttons
  for (let ing of ingredients) {
    image(ing.img, ing.x, ing.y, ing.size, ing.size);
  }

  // Draw dragged topping
  if (draggedTopping !== null) {
    image(draggedTopping.img, mouseX, mouseY, draggedTopping.size, draggedTopping.size);
  }

  // Done button
  let btnX = width / 2;
  let btnY = height - 60;
  let btnW = 240;
  let btnH = 75;

  if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
    fill(120, 220, 255);
  } else {
    fill(80, 180, 255);
  }

  stroke(255);
  strokeWeight(5);
  rect(btnX - btnW/2, btnY - btnH/2, btnW, btnH, 20);

  fill(255);
  noStroke();
  textSize(48);
  textStyle(BOLD);
  text('DONE', btnX, btnY);
}

function mousePressed() {
  if (gameState === 0) {
    // Start button
    let btnX = width / 2;
    let btnY = height / 2 + 180;
    let btnW = 380;
    let btnH = 100;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      gameState = 1;
    }
  } else if (gameState === 1) {
    // Sauce selection - click left or right half
    if (mouseX < width / 2) {
      selectedSauce = 'green';
      gameState = 2;
    } else {
      selectedSauce = 'red';
      gameState = 2;
    }
  } else if (gameState === 2) {
    // Check if clicking cheese to drag
    let cheeseX = width / 2;
    let cheeseY = height - 130;
    if (dist(mouseX, mouseY, cheeseX, cheeseY) < 175) {
      draggedCheese = true;
    }
  } else if (gameState === 3) {
    // Check if clicking ingredient
    for (let ing of ingredients) {
      if (dist(mouseX, mouseY, ing.x, ing.y) < ing.size / 2) {
        // Start dragging - create a copy (BIGGER topping)
        draggedTopping = {
          img: ing.img,
          name: ing.name,
          size: 220,
          x: mouseX,
          y: mouseY
        };
        dragOffsetX = mouseX - ing.x;
        dragOffsetY = mouseY - ing.y;
        return;
      }
    }

    // Check done button
    let btnX = width / 2;
    let btnY = height - 60;
    let btnW = 240;
    let btnH = 75;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      // Pizza complete!
      background(250, 240, 220);

      fill(255, 100, 50);
      stroke(255);
      strokeWeight(8);
      textSize(120);
      textStyle(BOLD);
      text('Pizza Complete!', width / 2, height / 2);

      noLoop();
    }
  }
}

function mouseDragged() {
  if (gameState === 2 && draggedCheese) {
    // Cheese is being dragged - nothing special needed, just redraw
  } else if (gameState === 3 && draggedTopping !== null) {
    draggedTopping.x = mouseX;
    draggedTopping.y = mouseY;
  }
}

function mouseReleased() {
  if (gameState === 2 && draggedCheese) {
    // Check if cheese was dragged to the pizza
    let pizzaCenterX = width / 2;
    let pizzaCenterY = height / 2 - 20;

    if (dist(mouseX, mouseY, pizzaCenterX, pizzaCenterY) < 300) {
      // Cheese added! Go to toppings screen
      gameState = 3;
    }

    draggedCheese = false;
  } else if (gameState === 3 && draggedTopping !== null) {
    // Drop the topping on the pizza
    let pizzaCenterX = width / 2;
    let pizzaCenterY = height / 2;
    let pizzaRadius = 400;

    if (dist(mouseX, mouseY, pizzaCenterX, pizzaCenterY) < pizzaRadius) {
      toppings.push({
        img: draggedTopping.img,
        name: draggedTopping.name,
        x: mouseX,
        y: mouseY,
        size: draggedTopping.size
      });
    }

    draggedTopping = null;
  }
}

function isMouseOver(x, y, w, h) {
  return mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h;
}
