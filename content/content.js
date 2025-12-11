// Content script to extract headings from the page

// Create sidebar element
function createSidebar() {
  // Check if sidebar already exists
  if (document.getElementById('html-outline-sidebar')) {
    return;
  }
  
  const sidebar = document.createElement('div');
  sidebar.id = 'html-outline-sidebar';
  
  sidebar.innerHTML = `
    <div id="html-outline-header">
      <h2 id="html-outline-title">Page Outline</h2>
      <button id="html-outline-close">&times;</button>
    </div>
    <div id="html-outline-container">
      <div class="html-outline-no-headings">Loading outline...</div>
    </div>
    <div class="html-outline-instructions">
      Click on any heading to navigate to that section of the page.
    </div>
  `;
  
  document.body.appendChild(sidebar);
  
  // Add event listeners
  document.getElementById('html-outline-close').addEventListener('click', toggleSidebar);
  
  // Load headings
  loadOutline();
}

// Toggle sidebar visibility
function toggleSidebar() {
  const sidebar = document.getElementById('html-outline-sidebar');
  if (sidebar) {
    sidebar.classList.toggle('open');
  }
}

// Load and display outline
function loadOutline() {
  const headings = extractHeadings();
  displayOutline(headings);
}

function extractHeadings() {
  const headings = [];
  const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headingElements.forEach((element, index) => {
    // Add a temporary ID if the element doesn't have one
    let id = element.id;
    if (!id) {
      id = 'outline-heading-' + index;
      element.setAttribute('id', id);
    }
    
    headings.push({
      level: parseInt(element.tagName.charAt(1)),
      text: element.textContent.trim(),
      id: id
    });
  });
  
  return headings;
}

function displayOutline(headings) {
  const container = document.getElementById('html-outline-container');
  
  if (!container) return;
  
  if (headings.length === 0) {
    container.innerHTML = '<div class="html-outline-no-headings">No headings found on this page</div>';
    return;
  }
  
  container.innerHTML = '';
  
  headings.forEach(heading => {
    const item = document.createElement('div');
    item.className = `html-outline-item html-outline-level-${heading.level}`;
    item.textContent = heading.text;
    item.setAttribute('data-id', heading.id);
    
    item.addEventListener('click', () => {
      scrollToHeading(heading.id);
    });
    
    container.appendChild(item);
  });
}

// Scroll to a specific heading
function scrollToHeading(headingId) {
  const element = document.getElementById(headingId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Highlight the heading temporarily
    element.style.backgroundColor = '#ffff99';
    element.style.transition = 'background-color 0.5s';
    setTimeout(() => {
      element.style.backgroundColor = '';
    }, 2000);
  }
}

// Get the currently visible heading
function getCurrentHeading() {
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  if (headings.length === 0) return null;
  
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  
  // Find the heading closest to the top of the viewport
  let currentHeading = headings[0];
  let minDistance = Math.abs(scrollTop - (currentHeading.offsetTop || 0));
  
  for (let i = 1; i < headings.length; i++) {
    const heading = headings[i];
    const distance = Math.abs(scrollTop - (heading.offsetTop || 0));
    
    if (distance < minDistance) {
      minDistance = distance;
      currentHeading = heading;
    }
    
    // If we've scrolled past this heading and it's closer to the top than our current selection
    if ((heading.offsetTop || 0) <= scrollTop + 100 && distance < minDistance + 100) {
      minDistance = distance;
      currentHeading = heading;
    }
  }
  
  return currentHeading.id || null;
}

// Send message to background script when requested
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleSidebar') {
    createSidebar();
    toggleSidebar();
    sendResponse({ success: true });
  } else if (request.action === 'getCurrentHeading') {
    const headingId = getCurrentHeading();
    sendResponse({ headingId: headingId });
  }
});

// Notify background when the current heading changes
let lastHeadingId = null;
window.addEventListener('scroll', () => {
  clearTimeout(window.scrollTimeout);
  window.scrollTimeout = setTimeout(() => {
    const currentHeadingId = getCurrentHeading();
    if (currentHeadingId !== lastHeadingId) {
      lastHeadingId = currentHeadingId;
      // Highlight the current heading in the sidebar
      const items = document.querySelectorAll('.html-outline-item');
      items.forEach(item => {
        if (item.getAttribute('data-id') === currentHeadingId) {
          item.style.borderLeftColor = '#007bff';
          // Only scroll the sidebar if the item is not visible
          if (document.getElementById('html-outline-sidebar').classList.contains('open')) {
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          item.style.borderLeftColor = 'transparent';
        }
      });
    }
  }, 100);
});

// Create sidebar when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createSidebar);
} else {
  createSidebar();
}