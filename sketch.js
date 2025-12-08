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
  createCanvas(1200, 800);
  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  // Setup ingredient buttons - ALL 5 ingredients on left side
  let ingredientImgs = [mushImg, pepImg, basilImg, oliveImg, pineImg];
  let ingredientNames = ['mush', 'pep', 'basil', 'olive', 'pine'];

  for (let i = 0; i < ingredientImgs.length; i++) {
    ingredients.push({
      img: ingredientImgs[i],
      name: ingredientNames[i],
      x: 100,
      y: 150 + i * 160,
      size: 140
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
  image(baseImg, width / 2, height / 2, 800, 800);

  // Title
  fill(255, 100, 50);
  stroke(255);
  strokeWeight(8);
  textSize(110);
  textStyle(BOLD);
  text('PIZZA MAKER', width / 2, 120);

  // Start button
  let btnX = width / 2;
  let btnY = height / 2 + 150;
  let btnW = 350;
  let btnH = 90;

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
  textSize(52);
  textStyle(BOLD);
  text('START', btnX, btnY);
}

function drawSauceChoice() {
  // Title
  fill(50);
  stroke(255);
  strokeWeight(6);
  textSize(80);
  textStyle(BOLD);
  text('Choose Your Sauce', width / 2, 60);

  // Greens sauce
  let greenX = width / 3;
  let greenY = height / 2;
  image(greensImg, greenX, greenY, 380, 380);

  // Reds sauce
  let redX = 2 * width / 3;
  let redY = height / 2;
  image(redsImg, redX, redY, 380, 380);
}

function drawCheeseScreen() {
  // Sauce
  let sauceImg = selectedSauce === 'green' ? gsauceImg : rsauceImg;
  image(sauceImg, width / 2, height / 2 - 20, 500, 500);

  // Title
  fill(255, 180, 0);
  stroke(255);
  strokeWeight(6);
  textSize(80);
  textStyle(BOLD);
  text('Add Cheese!', width / 2, 50);

  // Cheese
  let cheeseX = width / 2;
  let cheeseY = height - 110;
  image(cheezeImg, cheeseX, cheeseY, 300, 300);
}

function drawToppingScreen() {
  // Pizza
  let pizzaImg = selectedSauce === 'green' ? gpizzaImg : rpizzaImg;
  image(pizzaImg, width / 2 + 80, height / 2, 650, 650);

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
  let btnX = width / 2 + 80;
  let btnY = height - 50;
  let btnW = 220;
  let btnH = 70;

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
  textSize(44);
  textStyle(BOLD);
  text('DONE', btnX, btnY);
}

function mousePressed() {
  if (gameState === 0) {
    // Start button
    let btnX = width / 2;
    let btnY = height / 2 + 200;
    let btnW = 350;
    let btnH = 90;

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
    // Cheese click - click bottom half
    if (mouseY > height / 2) {
      gameState = 3;
    }
  } else if (gameState === 3) {
    // Check if clicking ingredient
    for (let ing of ingredients) {
      if (dist(mouseX, mouseY, ing.x, ing.y) < ing.size / 2) {
        // Start dragging - create a copy
        draggedTopping = {
          img: ing.img,
          name: ing.name,
          size: 180,
          x: mouseX,
          y: mouseY
        };
        dragOffsetX = mouseX - ing.x;
        dragOffsetY = mouseY - ing.y;
        return;
      }
    }

    // Check done button
    let btnX = width / 2 + 80;
    let btnY = height - 50;
    let btnW = 220;
    let btnH = 70;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      // Pizza complete!
      background(250, 240, 220);

      fill(255, 100, 50);
      stroke(255);
      strokeWeight(8);
      textSize(110);
      textStyle(BOLD);
      text('Pizza Complete!', width / 2, height / 2);

      noLoop();
    }
  }
}

function mouseDragged() {
  if (gameState === 3 && draggedTopping !== null) {
    draggedTopping.x = mouseX;
    draggedTopping.y = mouseY;
  }
}

function mouseReleased() {
  if (gameState === 3 && draggedTopping !== null) {
    // Drop the topping on the pizza
    let pizzaCenterX = width / 2 + 80;
    let pizzaCenterY = height / 2;
    let pizzaRadius = 325;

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
