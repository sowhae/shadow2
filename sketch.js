let gameState = 0; // 0=start, 1=sauce choice, 2=cheese, 3=toppings

// Images
let baseImg;
let greensImg, redsImg;
let gsauceImg, rsauceImg;
let cheezeImg;
let gpizzaImg, rpizzaImg;
let mushImg, pepImg, basilImg;

// Font
let qilkaFont;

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

  // Load Qilka Bold font
  qilkaFont = loadFont('https://fonts.cdnfonts.com/s/19172/QilkaBold.woff');
}

function setup() {
  createCanvas(1200, 1200);
  textAlign(CENTER, CENTER);
  imageMode(CENTER);
  textFont(qilkaFont);

  // Setup ingredient buttons (only 3 ingredients)
  let ingredientImgs = [mushImg, pepImg, basilImg];
  let ingredientNames = ['mush', 'pep', 'basil'];

  for (let i = 0; i < ingredientImgs.length; i++) {
    ingredients.push({
      img: ingredientImgs[i],
      name: ingredientNames[i],
      x: 150,
      y: 250 + i * 200,
      size: 120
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
  text('PIZZA MAKER', width / 2, 250);

  // Start button
  let btnX = width / 2;
  let btnY = height / 2 + 150;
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
  // NO base.PNG background - just plain background

  // Title
  fill(0);
  stroke(255);
  strokeWeight(6);
  textSize(72);
  text('Choose Your Sauce', width / 2, 150);

  // Greens sauce
  let greenX = width / 3;
  let greenY = height / 2;
  image(greensImg, greenX, greenY, 350, 350);

  // Reds sauce
  let redX = 2 * width / 3;
  let redY = height / 2;
  image(redsImg, redX, redY, 350, 350);

  // Hover effect
  if (dist(mouseX, mouseY, greenX, greenY) < 175) {
    noFill();
    stroke(255, 255, 0);
    strokeWeight(8);
    ellipse(greenX, greenY, 370, 370);
  }

  if (dist(mouseX, mouseY, redX, redY) < 175) {
    noFill();
    stroke(255, 255, 0);
    strokeWeight(8);
    ellipse(redX, redY, 370, 370);
  }
}

function drawCheeseScreen() {
  // NO base.PNG background

  // Show selected sauce (larger)
  let sauceImg = selectedSauce === 'green' ? gsauceImg : rsauceImg;
  image(sauceImg, width / 2, height / 2, 600, 600);

  // Title
  fill(0);
  stroke(255);
  strokeWeight(6);
  textSize(72);
  text('Add Cheese!', width / 2, 120);

  // Cheese
  let cheeseX = width / 2;
  let cheeseY = height - 200;
  image(cheezeImg, cheeseX, cheeseY, 300, 300);

  // Hover effect
  if (dist(mouseX, mouseY, cheeseX, cheeseY) < 150) {
    noFill();
    stroke(255, 255, 0);
    strokeWeight(8);
    ellipse(cheeseX, cheeseY, 320, 320);
  }
}

function drawToppingScreen() {
  // NO base.PNG background

  // Pizza (much larger)
  let pizzaImg = selectedSauce === 'green' ? gpizzaImg : rpizzaImg;
  image(pizzaImg, width / 2 + 50, height / 2, 700, 700);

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
      strokeWeight(5);
      ellipse(ing.x, ing.y, ing.size + 15, ing.size + 15);
    }
  }

  // Draw dragged topping
  if (draggedTopping !== null) {
    image(draggedTopping.img, mouseX, mouseY, draggedTopping.size, draggedTopping.size);
  }

  // Done button
  let btnX = width / 2 + 50;
  let btnY = height - 80;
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
    let btnY = height / 2 + 150;
    let btnW = 300;
    let btnH = 80;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      gameState = 1;
    }
  } else if (gameState === 1) {
    // Sauce selection
    let greenX = width / 3;
    let greenY = height / 2;
    let redX = 2 * width / 3;
    let redY = height / 2;

    if (dist(mouseX, mouseY, greenX, greenY) < 175) {
      selectedSauce = 'green';
      gameState = 2;
    } else if (dist(mouseX, mouseY, redX, redY) < 175) {
      selectedSauce = 'red';
      gameState = 2;
    }
  } else if (gameState === 2) {
    // Cheese click
    let cheeseX = width / 2;
    let cheeseY = height - 200;

    if (dist(mouseX, mouseY, cheeseX, cheeseY) < 150) {
      gameState = 3;
    }
  } else if (gameState === 3) {
    // Check if clicking ingredient
    for (let ing of ingredients) {
      if (dist(mouseX, mouseY, ing.x, ing.y) < ing.size / 2) {
        // Start dragging - create a copy (MUCH BIGGER toppings)
        draggedTopping = {
          img: ing.img,
          name: ing.name,
          size: 150,  // MUCH BIGGER!
          x: mouseX,
          y: mouseY
        };
        dragOffsetX = mouseX - ing.x;
        dragOffsetY = mouseY - ing.y;
        return;
      }
    }

    // Check done button
    let btnX = width / 2 + 50;
    let btnY = height - 80;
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
    let pizzaCenterX = width / 2 + 50;
    let pizzaCenterY = height / 2;
    let pizzaRadius = 350;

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
