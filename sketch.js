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
  createCanvas(1000, 1000);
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
  background(250, 240, 230); // Warm background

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
  // Background with gradient effect
  for (let i = 0; i < height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(color(255, 240, 200), color(255, 200, 150), inter);
    stroke(c);
    line(0, i, width, i);
  }

  image(baseImg, width / 2, height / 2, width, height);

  // Title with glow effect
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = 'rgba(255, 150, 0, 0.5)';

  fill(255, 100, 50);
  stroke(255);
  strokeWeight(8);
  textSize(110);
  textStyle(BOLD);
  text('PIZZA MAKER', width / 2, 150);

  drawingContext.shadowBlur = 0;

  // Pretty start button with shadow
  let btnX = width / 2;
  let btnY = height / 2 + 200;
  let btnW = 350;
  let btnH = 90;

  // Button shadow
  fill(0, 0, 0, 50);
  noStroke();
  rect(btnX - btnW/2 + 5, btnY - btnH/2 + 5, btnW, btnH, 20);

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
  // Gradient background
  for (let i = 0; i < height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(color(200, 255, 200), color(255, 200, 200), inter);
    stroke(c);
    line(0, i, width, i);
  }

  // Title with shadow
  drawingContext.shadowBlur = 15;
  drawingContext.shadowColor = 'rgba(0, 0, 0, 0.3)';

  fill(50);
  stroke(255);
  strokeWeight(6);
  textSize(80);
  textStyle(BOLD);
  text('Choose Your Sauce', width / 2, 80);

  drawingContext.shadowBlur = 0;

  // Greens sauce with shadow
  let greenX = width / 4;
  let greenY = height / 2 + 50;

  // Shadow
  fill(0, 0, 0, 30);
  noStroke();
  ellipse(greenX, greenY + 10, 460, 460);

  image(greensImg, greenX, greenY, 450, 450);

  // Reds sauce with shadow
  let redX = 3 * width / 4;
  let redY = height / 2 + 50;

  // Shadow
  fill(0, 0, 0, 30);
  noStroke();
  ellipse(redX, redY + 10, 460, 460);

  image(redsImg, redX, redY, 450, 450);
}

function drawCheeseScreen() {
  // Gradient background
  for (let i = 0; i < height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(color(255, 255, 200), color(255, 230, 150), inter);
    stroke(c);
    line(0, i, width, i);
  }

  // Sauce with shadow
  let sauceImg = selectedSauce === 'green' ? gsauceImg : rsauceImg;

  fill(0, 0, 0, 30);
  noStroke();
  ellipse(width / 2, height / 2 - 40, 720, 720);

  image(sauceImg, width / 2, height / 2 - 50, 700, 700);

  // Title
  drawingContext.shadowBlur = 15;
  drawingContext.shadowColor = 'rgba(0, 0, 0, 0.3)';

  fill(255, 180, 0);
  stroke(255);
  strokeWeight(6);
  textSize(80);
  textStyle(BOLD);
  text('Add Cheese!', width / 2, 60);

  drawingContext.shadowBlur = 0;

  // Cheese with shadow
  let cheeseX = width / 2;
  let cheeseY = height - 120;

  fill(0, 0, 0, 30);
  noStroke();
  ellipse(cheeseX, cheeseY + 10, 420, 420);

  image(cheezeImg, cheeseX, cheeseY, 400, 400);
}

function drawToppingScreen() {
  // Gradient background
  for (let i = 0; i < height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(color(255, 240, 220), color(255, 220, 200), inter);
    stroke(c);
    line(0, i, width, i);
  }

  // Pizza with shadow
  let pizzaImg = selectedSauce === 'green' ? gpizzaImg : rpizzaImg;

  fill(0, 0, 0, 40);
  noStroke();
  ellipse(width / 2 + 100, height / 2 + 15, 820, 820);

  image(pizzaImg, width / 2 + 100, height / 2, 800, 800);

  // Draw placed toppings
  for (let t of toppings) {
    // Shadow for each topping
    fill(0, 0, 0, 30);
    noStroke();
    ellipse(t.x + 3, t.y + 3, t.size + 10, t.size + 10);
    image(t.img, t.x, t.y, t.size, t.size);
  }

  // Draw ingredient buttons with shadows
  for (let ing of ingredients) {
    // Shadow
    fill(0, 0, 0, 40);
    noStroke();
    ellipse(ing.x + 3, ing.y + 3, ing.size + 10, ing.size + 10);

    // Ingredient
    image(ing.img, ing.x, ing.y, ing.size, ing.size);

    // Hover glow
    if (dist(mouseX, mouseY, ing.x, ing.y) < ing.size / 2) {
      noFill();
      stroke(255, 200, 0, 150);
      strokeWeight(4);
      ellipse(ing.x, ing.y, ing.size + 20, ing.size + 20);
    }
  }

  // Draw dragged topping with shadow
  if (draggedTopping !== null) {
    fill(0, 0, 0, 30);
    noStroke();
    ellipse(mouseX + 5, mouseY + 5, draggedTopping.size + 10, draggedTopping.size + 10);
    image(draggedTopping.img, mouseX, mouseY, draggedTopping.size, draggedTopping.size);
  }

  // Pretty done button
  let btnX = width / 2 + 100;
  let btnY = height - 60;
  let btnW = 220;
  let btnH = 75;

  // Button shadow
  fill(0, 0, 0, 50);
  noStroke();
  rect(btnX - btnW/2 + 4, btnY - btnH/2 + 4, btnW, btnH, 20);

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
    let btnX = width / 2 + 100;
    let btnY = height - 60;
    let btnW = 220;
    let btnH = 75;

    if (isMouseOver(btnX - btnW/2, btnY - btnH/2, btnW, btnH)) {
      // Pizza complete!
      background(255, 230, 200);

      drawingContext.shadowBlur = 30;
      drawingContext.shadowColor = 'rgba(255, 150, 0, 0.5)';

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
    let pizzaCenterX = width / 2 + 100;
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
