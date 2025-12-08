let gameState = 0; // 0=start, 1=sauce choice, 2=cheese, 3=toppings

// Images
let baseImg;
let greensImg, redsImg;
let gsauceImg, rsauceImg;
let cheezeImg;
let gpizzaImg, rpizzaImg;
let oliveImg, mushImg, pepImg, basilImg, pineImg;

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
  baseImg = loadImage('/images/base.PNG');
  greensImg = loadImage('/images/greens.PNG');
  redsImg = loadImage('/images/reds.PNG');
  gsauceImg = loadImage('/images/gsauce.PNG');
  rsauceImg = loadImage('/images/rsauce.PNG');
  cheezeImg = loadImage('/images/cheeze.PNG');
  gpizzaImg = loadImage('/images/gpizza.PNG');
  rpizzaImg = loadImage('/images/rpizza.PNG');
  oliveImg = loadImage('/images/olive.PNG');
  mushImg = loadImage('/images/mush.PNG');
  pepImg = loadImage('/images/pep.PNG');
  basilImg = loadImage('/images/basil.PNG');
  pineImg = loadImage('/images/pine.PNG');
}

function setup() {
  createCanvas(800, 800);
  textAlign(CENTER, CENTER);
  imageMode(CENTER);

  // Setup ingredient buttons
  let ingredientImgs = [oliveImg, mushImg, pepImg, basilImg, pineImg];
  let ingredientNames = ['olive', 'mush', 'pep', 'basil', 'pine'];

  for (let i = 0; i < ingredientImgs.length; i++) {
    ingredients.push({
      img: ingredientImgs[i],
      name: ingredientNames[i],
      x: 100,
      y: 150 + i * 120,
      size: 80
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
  strokeWeight(4);
  textSize(64);
  text('PIZZA MAKER', width / 2, 200);

  // Start button
  let btnX = width / 2;
  let btnY = height / 2 + 100;
  let btnW = 200;
  let btnH = 60;

  if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
    fill(100, 200, 100);
  } else {
    fill(50, 150, 50);
  }

  stroke(255);
  strokeWeight(3);
  rect(btnX - btnW/2, btnY - btnH/2, btnW, btnH, 10);

  fill(255);
  noStroke();
  textSize(32);
  text('START', btnX, btnY);
}

function drawSauceChoice() {
  // Background
  image(baseImg, width / 2, height / 2, width, height);

  // Title
  fill(255);
  stroke(0);
  strokeWeight(4);
  textSize(48);
  text('Choose Your Sauce', width / 2, 100);

  // Greens sauce
  let greenX = width / 3;
  let greenY = height / 2;
  image(greensImg, greenX, greenY, 250, 250);

  // Reds sauce
  let redX = 2 * width / 3;
  let redY = height / 2;
  image(redsImg, redX, redY, 250, 250);

  // Hover effect
  if (dist(mouseX, mouseY, greenX, greenY) < 125) {
    noFill();
    stroke(255, 255, 0);
    strokeWeight(5);
    ellipse(greenX, greenY, 260, 260);
  }

  if (dist(mouseX, mouseY, redX, redY) < 125) {
    noFill();
    stroke(255, 255, 0);
    strokeWeight(5);
    ellipse(redX, redY, 260, 260);
  }
}

function drawCheeseScreen() {
  // Background
  image(baseImg, width / 2, height / 2, width, height);

  // Show selected sauce
  let sauceImg = selectedSauce === 'green' ? gsauceImg : rsauceImg;
  image(sauceImg, width / 2, height / 2 - 50, 400, 400);

  // Title
  fill(255);
  stroke(0);
  strokeWeight(4);
  textSize(48);
  text('Add Cheese!', width / 2, 100);

  // Cheese
  let cheeseX = width / 2;
  let cheeseY = height - 150;
  image(cheezeImg, cheeseX, cheeseY, 200, 200);

  // Hover effect
  if (dist(mouseX, mouseY, cheeseX, cheeseY) < 100) {
    noFill();
    stroke(255, 255, 0);
    strokeWeight(5);
    ellipse(cheeseX, cheeseY, 210, 210);
  }
}

function drawToppingScreen() {
  // Background
  image(baseImg, width / 2, height / 2, width, height);

  // Pizza
  let pizzaImg = selectedSauce === 'green' ? gpizzaImg : rpizzaImg;
  image(pizzaImg, width / 2, height / 2, 450, 450);

  // Draw placed toppings
  for (let t of toppings) {
    image(t.img, t.x, t.y, t.size, t.size);
  }

  // Draw ingredient buttons on left side
  for (let ing of ingredients) {
    image(ing.img, ing.x, ing.y, ing.size, ing.size);

    // Highlight on hover
    if (dist(mouseX, mouseY, ing.x, ing.y) < ing.size / 2) {
      noFill();
      stroke(255, 255, 0);
      strokeWeight(3);
      ellipse(ing.x, ing.y, ing.size + 10, ing.size + 10);
    }
  }

  // Draw dragged topping
  if (draggedTopping !== null) {
    image(draggedTopping.img, mouseX, mouseY, draggedTopping.size, draggedTopping.size);
  }

  // Done button
  let btnX = width / 2;
  let btnY = height - 50;
  let btnW = 150;
  let btnH = 50;

  if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
    fill(100, 200, 255);
  } else {
    fill(50, 150, 255);
  }

  stroke(255);
  strokeWeight(3);
  rect(btnX - btnW/2, btnY - btnH/2, btnW, btnH, 10);

  fill(255);
  noStroke();
  textSize(28);
  text('DONE', btnX, btnY);
}

function mousePressed() {
  if (gameState === 0) {
    // Start button
    let btnX = width / 2;
    let btnY = height / 2 + 100;
    let btnW = 200;
    let btnH = 60;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      gameState = 1;
    }
  } else if (gameState === 1) {
    // Sauce selection
    let greenX = width / 3;
    let greenY = height / 2;
    let redX = 2 * width / 3;
    let redY = height / 2;

    if (dist(mouseX, mouseY, greenX, greenY) < 125) {
      selectedSauce = 'green';
      gameState = 2;
    } else if (dist(mouseX, mouseY, redX, redY) < 125) {
      selectedSauce = 'red';
      gameState = 2;
    }
  } else if (gameState === 2) {
    // Cheese click
    let cheeseX = width / 2;
    let cheeseY = height - 150;

    if (dist(mouseX, mouseY, cheeseX, cheeseY) < 100) {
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
          size: 60,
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
    let btnY = height - 50;
    let btnW = 150;
    let btnH = 50;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      // Pizza complete!
      fill(255);
      stroke(0);
      strokeWeight(4);
      textSize(48);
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
    let pizzaCenterX = width / 2;
    let pizzaCenterY = height / 2;
    let pizzaRadius = 225;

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
