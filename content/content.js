// Content script to extract headings from the page

// Create sidebar element
function createSidebar() {
  try {
    // Check if sidebar already exists
    if (document.getElementById('html-outline-sidebar')) {
      console.log('HTML Outline: Sidebar already exists');
      return true; // Sidebar already exists
    }
    
    const sidebar = document.createElement('div');
    sidebar.id = 'html-outline-sidebar';
    
    sidebar.innerHTML = `
      <div id="html-outline-resize-handle"></div>
      <div id="html-outline-header">
        <h2 id="html-outline-title">Page Outline</h2>
        <button id="html-outline-close">&times;</button>
      </div>
      <div id="html-outline-container">
        <div class="html-outline-no-headings">Loading outline...</div>
      </div>
      <div class="html-outline-instructions">
        Click on any heading to navigate to that section of the page.
        Drag the left edge to resize.
      </div>
    `;
    
    document.body.appendChild(sidebar);
    
    // Add event listeners
    document.getElementById('html-outline-close').addEventListener('click', toggleSidebar);
    
    // Add resize functionality
    addResizeFunctionality(sidebar);
    
    // Load headings
    loadOutline();
    
    console.log('HTML Outline: Sidebar created successfully');
    return true; // Sidebar created successfully
  } catch (error) {
    console.error('HTML Outline: Error creating sidebar:', error);
    return false;
  }
}

// Toggle sidebar visibility
function toggleSidebar() {
  const sidebar = document.getElementById('html-outline-sidebar');
  if (sidebar) {
    sidebar.classList.toggle('open');
  }
}

// Add resize functionality to the sidebar
function addResizeFunctionality(sidebar) {
  const resizeHandle = document.getElementById('html-outline-resize-handle');
  if (!resizeHandle) return;
  
  let isResizing = false;
  let startX;
  let startWidth;
  
  resizeHandle.addEventListener('mousedown', (e) => {
    isResizing = true;
    startX = e.clientX;
    startWidth = parseInt(document.defaultView.getComputedStyle(sidebar).width, 10);
    document.body.style.cursor = 'col-resize';
    e.preventDefault();
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isResizing) return;
    
    const width = startWidth - (e.clientX - startX);
    // Set minimum and maximum width
    if (width > 200 && width < 800) {
      sidebar.style.width = width + 'px';
      // Adjust the hidden position based on new width
      if (!sidebar.classList.contains('open')) {
        sidebar.style.right = (-width - 10) + 'px';
      }
    }
  });
  
  document.addEventListener('mouseup', () => {
    isResizing = false;
    document.body.style.cursor = '';
  });
}

// Load and display outline
function loadOutline() {
  try {
    console.log('HTML Outline: Loading outline');
    const headings = extractHeadings();
    console.log('HTML Outline: Found', headings.length, 'headings');
    displayOutline(headings);
  } catch (error) {
    console.error('HTML Outline: Error loading outline:', error);
    const container = document.getElementById('html-outline-container');
    if (container) {
      container.innerHTML = '<div class="html-outline-no-headings">Error loading outline</div>';
    }
  }
}

function extractHeadings() {
  const headings = [];
  const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  console.log('HTML Outline: Found', headingElements.length, 'heading elements');
  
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
    // Ensure DOM is ready before creating sidebar
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        createSidebar();
        toggleSidebar();
        sendResponse({ success: true });
      });
    } else {
      createSidebar();
      toggleSidebar();
      sendResponse({ success: true });
    }
    // Return true to indicate we'll send a response asynchronously
    return true;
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

// Initialize sidebar when the page loads
// We'll create the sidebar only when requested to avoid interfering with page layout
// createSidebar is called when the user clicks the browser action button