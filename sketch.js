let gameState = 0; // 0=start, 1=sauce choice, 2=cheese, 3=toppings

// Images
let baseImg;
let greensImg, redsImg;
let gsauceImg, rsauceImg;
let cheezeImg;
let gpizzaImg, rpizzaImg;
let mushImg, pepImg, basilImg;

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
}

function setup() {
  createCanvas(1000, 1000);
  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  // Setup ingredient buttons (only 3 ingredients) - positioned on left
  let ingredientImgs = [mushImg, pepImg, basilImg];
  let ingredientNames = ['mush', 'pep', 'basil'];

  for (let i = 0; i < ingredientImgs.length; i++) {
    ingredients.push({
      img: ingredientImgs[i],
      name: ingredientNames[i],
      x: 120,
      y: 200 + i * 250,
      size: 180
    });
  }
}

function draw() {
  background(220);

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
  // Background
  image(baseImg, width / 2, height / 2, width, height);

  // Title
  fill(255);
  stroke(0);
  strokeWeight(6);
  textSize(96);
  text('PIZZA MAKER', width / 2, 150);

  // Start button
  let btnX = width / 2;
  let btnY = height / 2 + 200;
  let btnW = 300;
  let btnH = 80;

  if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
    fill(100, 200, 100);
  } else {
    fill(50, 150, 50);
  }

  stroke(255);
  strokeWeight(4);
  rect(btnX - btnW/2, btnY - btnH/2, btnW, btnH, 15);

  fill(255);
  noStroke();
  textSize(48);
  text('START', btnX, btnY);
}

function drawSauceChoice() {
  // NO base.PNG background

  // Title
  fill(0);
  stroke(255);
  strokeWeight(6);
  textSize(72);
  text('Choose Your Sauce', width / 2, 80);

  // Greens sauce - MUCH BIGGER
  let greenX = width / 4;
  let greenY = height / 2 + 50;
  image(greensImg, greenX, greenY, 450, 450);

  // Reds sauce - MUCH BIGGER
  let redX = 3 * width / 4;
  let redY = height / 2 + 50;
  image(redsImg, redX, redY, 450, 450);
}

function drawCheeseScreen() {
  // NO base.PNG background

  // Show selected sauce - HUGE
  let sauceImg = selectedSauce === 'green' ? gsauceImg : rsauceImg;
  image(sauceImg, width / 2, height / 2 - 50, 700, 700);

  // Title
  fill(0);
  stroke(255);
  strokeWeight(6);
  textSize(72);
  text('Add Cheese!', width / 2, 60);

  // Cheese - BIGGER
  let cheeseX = width / 2;
  let cheeseY = height - 120;
  image(cheezeImg, cheeseX, cheeseY, 400, 400);
}

function drawToppingScreen() {
  // NO base.PNG background

  // Pizza - HUGE
  let pizzaImg = selectedSauce === 'green' ? gpizzaImg : rpizzaImg;
  image(pizzaImg, width / 2 + 100, height / 2, 800, 800);

  // Draw placed toppings
  for (let t of toppings) {
    image(t.img, t.x, t.y, t.size, t.size);
  }

  // Draw ingredient buttons on left side - BIGGER
  for (let ing of ingredients) {
    image(ing.img, ing.x, ing.y, ing.size, ing.size);
  }

  // Draw dragged topping
  if (draggedTopping !== null) {
    image(draggedTopping.img, mouseX, mouseY, draggedTopping.size, draggedTopping.size);
  }

  // Done button
  let btnX = width / 2 + 100;
  let btnY = height - 60;
  let btnW = 200;
  let btnH = 70;

  if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
    fill(100, 200, 255);
  } else {
    fill(50, 150, 255);
  }

  stroke(255);
  strokeWeight(4);
  rect(btnX - btnW/2, btnY - btnH/2, btnW, btnH, 15);

  fill(255);
  noStroke();
  textSize(40);
  text('DONE', btnX, btnY);
}

function mousePressed() {
  if (gameState === 0) {
    // Start button
    let btnX = width / 2;
    let btnY = height / 2 + 200;
    let btnW = 300;
    let btnH = 80;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      gameState = 1;
    }
  } else if (gameState === 1) {
    // Sauce selection - just check which half of screen
    if (mouseX < width / 2) {
      // Left side - green
      selectedSauce = 'green';
      gameState = 2;
    } else {
      // Right side - red
      selectedSauce = 'red';
      gameState = 2;
    }
  } else if (gameState === 2) {
    // Cheese click - just check if clicked on bottom half
    if (mouseY > height / 2) {
      gameState = 3;
    }
  } else if (gameState === 3) {
    // Check if clicking ingredient
    for (let ing of ingredients) {
      if (dist(mouseX, mouseY, ing.x, ing.y) < ing.size / 2) {
        // Start dragging - create a copy (HUGE toppings)
        draggedTopping = {
          img: ing.img,
          name: ing.name,
          size: 200,  // HUGE!
          x: mouseX,
          y: mouseY
        };
        dragOffsetX = mouseX - ing.x;
        dragOffsetY = mouseY - ing.y;
        return;
      }
    }

    // Check done button
    let btnX = width / 2 + 100;
    let btnY = height - 60;
    let btnW = 200;
    let btnH = 70;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      // Pizza complete!
      fill(255);
      stroke(0);
      strokeWeight(6);
      textSize(96);
      text('Pizza Complete!', width / 2, height / 2);
      noLoop(); // Stop the draw loop
    }
  }
}

function mouseDragged() {
  if (gameState === 3 && draggedTopping !== null) {
    // Topping follows mouse
    draggedTopping.x = mouseX;
    draggedTopping.y = mouseY;
  }
}

function mouseReleased() {
  if (gameState === 3 && draggedTopping !== null) {
    // Drop the topping on the pizza
    let pizzaCenterX = width / 2 + 100;
    let pizzaCenterY = height / 2;
    let pizzaRadius = 400;

    // Check if dropped on pizza area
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
