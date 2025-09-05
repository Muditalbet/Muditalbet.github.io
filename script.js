// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Portfolio loaded successfully!');
    
    // Initialize parallax effects
    initParallaxEffects();
    
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Initialize section animations
    initSectionAnimations();
    
    // Initialize Projects Section
    initProjects();
    
    // Get elements for the reveal animation
    const nameElement = document.querySelector('.name');
    const subtitleElement = document.querySelector('.subtitle');
    const topLine = document.querySelector('.reveal-line-top');
    const bottomLine = document.querySelector('.reveal-line-bottom');
    const navbar = document.querySelector('.navbar');
    const pageEmail = document.querySelector('.page-email');
    
    // Function to start the revealing animation
    function startRevealAnimation() {
        // Step 1: Expand the lines horizontally while overlapped (duration: 1s)
        setTimeout(() => {
            topLine.classList.add('expanded');
            bottomLine.classList.add('expanded');
        }, 300);
        
        // Step 2: Separate the lines vertically AND reveal text simultaneously (starts at 1.1s - reduced wait)
        setTimeout(() => {
            topLine.classList.add('separated');
            bottomLine.classList.add('separated');
            nameElement.classList.add('revealed'); // Text reveals as lines separate
        }, 1100);
        
        // Step 3: Fade in the subtitle
        setTimeout(() => {
            subtitleElement.style.opacity = '1';
            subtitleElement.style.transform = 'translateY(0)';
        }, 2200);
        
        // Step 4: Show navigation bar and email after animation completes
        setTimeout(() => {
            navbar.classList.add('visible');
            pageEmail.classList.add('visible');
        }, 2800);
        
        // Step 5: Start network background after name reveal completes
        setTimeout(() => {
            initNetworkBackground();
        }, 3200);
    }
    
    // Start the animation sequence
    startRevealAnimation();
    
    // Add click event to name for interaction
    nameElement.addEventListener('click', function() {
        this.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 200);
    });
    
    // Optional: Replay animation on double-click
    nameElement.addEventListener('dblclick', function() {
        // Clear existing network first
        const networkNodes = document.querySelector('.network-nodes');
        const networkSvg = document.querySelector('.network-svg');
        const dataPackets = document.querySelector('.data-packets');
        if (networkNodes) networkNodes.innerHTML = '';
        if (networkSvg) networkSvg.innerHTML = '';
        if (dataPackets) dataPackets.innerHTML = '';
        
        // Reset all elements
        nameElement.classList.remove('revealed');
        topLine.classList.remove('expanded', 'separated');
        bottomLine.classList.remove('expanded', 'separated');
        subtitleElement.style.opacity = '0';
        subtitleElement.style.transform = 'translateY(20px)';
        navbar.classList.remove('visible'); // Hide navbar during replay
        pageEmail.classList.remove('visible'); // Hide email during replay
        
        // Restart animation after a brief delay
        setTimeout(startRevealAnimation, 200);
    });
});

// Network Background Animation System
function initNetworkBackground() {
    const networkBackground = document.querySelector('.network-background');
    const networkSvg = document.querySelector('.network-svg');
    const networkNodes = document.querySelector('.network-nodes');
    const dataPackets = document.querySelector('.data-packets');
    
    const nodes = [];
    const connections = [];
    
    // Smoothly show the network background
    setTimeout(() => {
        networkBackground.classList.add('visible');
    }, 100);
    
    // Get name area bounds to exclude from node placement
    function getNameAreaBounds() {
        const nameSection = document.querySelector('.name-section');
        if (nameSection) {
            const rect = nameSection.getBoundingClientRect();
            return {
                left: rect.left - 50,  // Add 50px buffer
                right: rect.right + 50,
                top: rect.top - 50,
                bottom: rect.bottom + 50
            };
        }
        // Fallback exclusion zone if element not found
        return {
            left: window.innerWidth * 0.25,
            right: window.innerWidth * 0.75,
            top: window.innerHeight * 0.35,
            bottom: window.innerHeight * 0.65
        };
    }
    
    // Check if a point is in the exclusion zone or outside first viewport
    function isInExclusionZone(x, y, bounds) {
        // Exclude name area
        const inNameArea = x >= bounds.left && x <= bounds.right && 
                          y >= bounds.top && y <= bounds.bottom;
        
        // Exclude areas outside first viewport (home section)
        const outsideFirstViewport = y > window.innerHeight;
        
        return inNameArea || outsideFirstViewport;
    }
    
    // Create network nodes
    function createNodes() {
        const nodeTypes = ['client', 'server', 'database'];
        const nodeCount = 25; // Increased from 15 for higher density
        const nameAreaBounds = getNameAreaBounds();
        
        let attempts = 0;
        const maxAttempts = nodeCount * 10; // Prevent infinite loop
        
        for (let i = 0; i < nodeCount && attempts < maxAttempts; i++) {
            attempts++;
            
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight; // Limit to first viewport
            
            // Skip if in name area exclusion zone or outside first viewport
            if (isInExclusionZone(x, y, nameAreaBounds)) {
                i--; // Try again for this node
                continue;
            }
            
            const node = {
                id: i,
                x: x,
                y: y,
                type: nodeTypes[Math.floor(Math.random() * nodeTypes.length)],
                element: null
            };
            
            // Create DOM element
            const nodeElement = document.createElement('div');
            nodeElement.className = `network-node ${node.type}`;
            nodeElement.style.left = node.x + 'px';
            nodeElement.style.top = node.y + 'px';
            nodeElement.style.animationDelay = Math.random() * 3 + 's';
            
            networkNodes.appendChild(nodeElement);
            node.element = nodeElement;
            nodes.push(node);
            
            // Smoothly load nodes with staggered timing
            setTimeout(() => {
                nodeElement.classList.add('loaded');
            }, i * 50 + Math.random() * 200); // Stagger node appearance
        }
    }
    
    // Create connections between nearby nodes
    function createConnections() {
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const distance = Math.sqrt(
                    Math.pow(nodes[i].x - nodes[j].x, 2) + 
                    Math.pow(nodes[i].y - nodes[j].y, 2)
                );
                
                // Connect more nodes for higher density (increased probability)
                if (distance < 300 && Math.random() > 0.6) { // Changed from 250px and 0.7
                    connections.push({
                        from: nodes[i],
                        to: nodes[j],
                        line: null
                    });
                }
            }
        }
    }
    
    // Draw connection lines
    function drawLines() {
        connections.forEach((connection, index) => {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', connection.from.x);
            line.setAttribute('y1', connection.from.y);
            line.setAttribute('x2', connection.to.x);
            line.setAttribute('y2', connection.to.y);
            line.className = 'network-line';
            line.style.animationDelay = Math.random() * 4 + 's';
            
            networkSvg.appendChild(line);
            connection.line = line;
            
            // Smoothly load lines with staggered timing after nodes
            setTimeout(() => {
                line.classList.add('loaded');
            }, (nodes.length * 50) + (index * 30) + Math.random() * 300);
        });
    }
    
    // Create and animate data packets
    function createDataPacket(connection) {
        const packet = document.createElement('div');
        packet.className = 'data-packet';
        
        const startX = connection.from.x;
        const startY = connection.from.y;
        const endX = connection.to.x;
        const endY = connection.to.y;
        
        packet.style.left = startX + 'px';
        packet.style.top = startY + 'px';
        packet.style.opacity = '1';
        
        // Create expanding trail that follows the packet
        const trail = document.createElement('div');
        trail.className = 'packet-trail';
        
        const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
        const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;
        
        trail.style.left = startX + 'px';
        trail.style.top = startY + 'px';
        trail.style.width = '0px'; // Start with 0 width
        trail.style.transform = `rotate(${angle}deg)`;
        trail.style.transformOrigin = '0 50%';
        trail.style.opacity = '0.6';
        
        dataPackets.appendChild(packet);
        dataPackets.appendChild(trail);
        
        // Animate packet movement and trail expansion simultaneously
        const duration = 2000 + Math.random() * 2000; // 2-4 seconds
        
        // Packet animation
        const packetAnimation = packet.animate([
            {
                left: startX + 'px',
                top: startY + 'px',
                opacity: 1
            },
            {
                left: endX + 'px',
                top: endY + 'px',
                opacity: 0.8
            }
        ], {
            duration: duration,
            easing: 'ease-in-out'
        });
        
        // Trail expansion animation (expands as packet moves)
        const trailAnimation = trail.animate([
            {
                width: '0px',
                opacity: 0.6
            },
            {
                width: length + 'px',
                opacity: 0.4
            }
        ], {
            duration: duration,
            easing: 'ease-in-out'
        });
        
        // When packet completes, fade out the trail
        packetAnimation.addEventListener('finish', () => {
            packet.remove();
            
            // Fade out trail after packet completes
            trail.animate([
                { opacity: 0.4 },
                { opacity: 0 }
            ], {
                duration: 1500,
                easing: 'ease-out'
            }).addEventListener('finish', () => {
                if (trail.parentNode) {
                    trail.remove();
                }
            });
        });
    }
    
    // Randomly send data packets
    function startDataFlow() {
        setInterval(() => {
            if (connections.length > 0 && Math.random() > 0.3) { // Much higher frequency - 70% chance
                const randomConnection = connections[Math.floor(Math.random() * connections.length)];
                createDataPacket(randomConnection);
            }
        }, 300); // Much faster interval - 300ms for high activity
        
        // Also create multiple packets simultaneously sometimes
        setInterval(() => {
            if (connections.length > 0 && Math.random() > 0.8) {
                const packetCount = 2 + Math.floor(Math.random() * 3); // 2-4 simultaneous packets
                for (let i = 0; i < packetCount; i++) {
                    const randomConnection = connections[Math.floor(Math.random() * connections.length)];
                    setTimeout(() => createDataPacket(randomConnection), i * 100);
                }
            }
        }, 1500); // Burst packets every 1.5 seconds
    }
    
    // Initialize network
    createNodes();
    createConnections();
    drawLines();
    
    // Start data flow after network elements have loaded
    const networkLoadTime = (nodes.length * 50) + (connections.length * 30) + 1000; // Calculate load time
    setTimeout(startDataFlow, networkLoadTime);
    
    // Handle window resize
    window.addEventListener('resize', () => {
        // Clear existing network
        networkNodes.innerHTML = '';
        networkSvg.innerHTML = '';
        dataPackets.innerHTML = '';
        nodes.length = 0;
        connections.length = 0;
        
        // Recreate network
        setTimeout(() => {
            createNodes();
            createConnections();
            drawLines();
        }, 500);
    });
}

// Parallax Effect System
function initParallaxEffects() {
    const parallaxLayers = document.querySelectorAll('.parallax-layer');
    const mountainLayers = document.querySelectorAll('.mountain-layer');
    const mountainClouds = document.querySelector('.mountain-clouds');
    const pageEmail = document.querySelector('.page-email');
    const navbar = document.querySelector('.navbar');
    const aboutSection = document.getElementById('about');
    let lastScrollTop = 0;
    
    function updateParallax() {
        const scrollY = window.pageYOffset;
        const windowHeight = window.innerHeight;
        
        // Handle parallax layers with much more subtle effect
        parallaxLayers.forEach(layer => {
            const speed = parseFloat(layer.dataset.speed) || 0.1;
            // Very subtle parallax - just enough for depth without losing content
            const yPos = -(scrollY * speed * 0.15); // Reduced from 0.5 to 0.15
            layer.style.transform = `translateY(${yPos}px)`;
        });
        
        // Handle individual mountain parallax effect based on about section visibility
        if (aboutSection) {
            const rect = aboutSection.getBoundingClientRect();
            const sectionTop = rect.top;
            const sectionHeight = rect.height;
            
            // Calculate scroll progress relative to about section
            // When section is entering view (positive values) and leaving view (negative values)
            const scrollProgress = Math.max(-1, Math.min(1, -sectionTop / windowHeight));
            
            mountainLayers.forEach((layer, index) => {
                const speed = parseFloat(layer.dataset.speed) || (0.2 + index * 0.1);
                
                // Different animation behavior for each layer
                let yOffset = 0;
                let opacity = 1;
                
                if (scrollProgress < 0) {
                    // Section is above viewport (scrolled past it)
                    // Mountains move down and fade out in sequence
                    const layerDelay = index * 0.3; // Staggered effect
                    const adjustedProgress = Math.max(-1, scrollProgress + layerDelay);
                    yOffset = Math.abs(adjustedProgress) * 100 * (index + 1); // Each layer moves more
                    opacity = Math.max(0.3, 1 + adjustedProgress * 2);
                } else if (scrollProgress > 0) {
                    // Section is entering or in viewport
                    // Mountains slide up into position
                    const layerDelay = (2 - index) * 0.2; // Front layers appear first
                    const adjustedProgress = Math.max(0, scrollProgress - layerDelay);
                    yOffset = (1 - adjustedProgress) * 80 * (index + 1);
                    opacity = Math.min(1, adjustedProgress * 2 + 0.3);
                }
                
                layer.style.transform = `translateY(${yOffset}px)`;
                layer.style.opacity = opacity;
            });
            
            // Handle cloud parallax effect
            if (mountainClouds) {
                const speed = parseFloat(mountainClouds.dataset.speed) || 0.4;
                const yPos = -(scrollY * speed * 0.2); // Clouds move differently
                mountainClouds.style.transform = `translateY(${yPos}px)`;
            }
        }
        
        // Handle email fade out when scrolling past home section
        if (pageEmail) {
            if (scrollY > windowHeight * 0.3) { // Start fading at 30% scroll
                pageEmail.classList.add('fade-out');
            } else {
                pageEmail.classList.remove('fade-out');
            }
        }
        
        // Handle navbar show/hide and adaptive styling on scroll
        if (navbar) {
            const currentScrollTop = scrollY;
            
            // Determine current section for navbar styling
            const homeSection = document.getElementById('home');
            const aboutSection = document.getElementById('about');
            const projectsSection = document.getElementById('projects');
            
            // Get section positions
            const homeRect = homeSection ? homeSection.getBoundingClientRect() : null;
            const aboutRect = aboutSection ? aboutSection.getBoundingClientRect() : null;
            const projectsRect = projectsSection ? projectsSection.getBoundingClientRect() : null;
            
            // Determine which section we're in and apply appropriate styling
            navbar.classList.remove('on-home-section', 'on-other-sections', 'on-projects-section');
            
            if (homeRect && homeRect.top <= 100 && homeRect.bottom >= 100) {
                // In home section - black text
                navbar.classList.add('on-home-section');
            } else if (aboutRect && aboutRect.top <= 100 && aboutRect.bottom >= 100) {
                // In about section - white text
                navbar.classList.add('on-other-sections');
            } else if (projectsRect && projectsRect.top <= 100 && projectsRect.bottom >= 100) {
                // In projects section - white text with light grey borders
                navbar.classList.add('on-projects-section');
            } else {
                // Default to home section styling when between sections
                navbar.classList.add('on-home-section');
            }
            
            if (currentScrollTop <= 50) {
                // At very top - show navbar
                navbar.classList.remove('scroll-hidden');
            } else if (currentScrollTop > windowHeight * 0.1) { // Show navbar after 10% scroll
                if (currentScrollTop > lastScrollTop && currentScrollTop > windowHeight * 0.2) {
                    // Scrolling down - hide navbar
                    navbar.classList.add('scroll-hidden');
                } else {
                    // Scrolling up - show navbar
                    navbar.classList.remove('scroll-hidden');
                }
            }
            
            lastScrollTop = currentScrollTop;
        }
    }
    
    // Smooth scroll performance optimization
    let ticking = false;
    
    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                updateParallax();
                ticking = false;
            });
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', onScroll);
    
    // Initialize parallax on load
    updateParallax();
}

// Smooth Scrolling for Navigation Links
function initSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Projects Section Enhancements
function initProjects() {
    // Intersection Observer for scroll-triggered animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const section = entry.target;
                
                // Animate header elements
                const title = section.querySelector('.section-title');
                const subtitle = section.querySelector('.projects-subtitle');
                
                if (title) {
                    setTimeout(() => title.classList.add('animate-in'), 100);
                }
                if (subtitle) {
                    setTimeout(() => subtitle.classList.add('animate-in'), 400);
                }
                
                // Animate project cards with staggered timing
                const cards = section.querySelectorAll('.project-card');
                cards.forEach((card, index) => {
                    setTimeout(() => {
                        card.classList.add('animate-in');
                        
                        // Animate card content
                        const title = card.querySelector('.project-title');
                        const description = card.querySelector('.project-description');
                        
                        if (title) {
                            setTimeout(() => title.classList.add('animate-in'), 200);
                        }
                        if (description) {
                            setTimeout(() => description.classList.add('animate-in'), 400);
                        }
                    }, 700 + (index * 200)); // Start after subtitle, stagger by 200ms
                });
            } else {
                // Reset animations when section is not visible
                const section = entry.target;
                
                const title = section.querySelector('.section-title');
                const subtitle = section.querySelector('.projects-subtitle');
                const cards = section.querySelectorAll('.project-card');
                
                if (title) title.classList.remove('animate-in');
                if (subtitle) subtitle.classList.remove('animate-in');
                
                cards.forEach(card => {
                    card.classList.remove('animate-in');
                    const cardTitle = card.querySelector('.project-title');
                    const cardDescription = card.querySelector('.project-description');
                    
                    if (cardTitle) cardTitle.classList.remove('animate-in');
                    if (cardDescription) cardDescription.classList.remove('animate-in');
                });
            }
        });
    }, { 
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    });

    // Observe the projects section
    const projectsSection = document.querySelector('.projects-section');
    if (projectsSection) {
        observer.observe(projectsSection);
    }

    // Add project card interactions
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.boxShadow = '0 20px 60px rgba(52, 152, 219, 0.3), 0 0 30px rgba(155, 89, 182, 0.2)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.3)';
        });
    });

    // Add click analytics for project links
    document.querySelectorAll('.project-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const projectTitle = link.closest('.project-card').querySelector('.project-title').textContent;
            const linkType = link.classList.contains('demo-link') ? 'Demo' : 'GitHub';
            console.log(`Project Link Clicked: ${projectTitle} - ${linkType}`);
            
            link.style.transform = 'scale(0.95)';
            setTimeout(() => {
                link.style.transform = '';
            }, 150);
        });
    });

    // Add dynamic background particles for projects section
    createProjectParticles();
}

function createProjectParticles() {
    const projectsSection = document.querySelector('.projects-section');
    if (!projectsSection) return;

    // Create floating particles
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: rgba(52, 152, 219, ${Math.random() * 0.3 + 0.1});
            border-radius: 50%;
            pointer-events: none;
            z-index: 1;
            animation: floatParticle ${Math.random() * 10 + 15}s linear infinite;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
        `;
        projectsSection.appendChild(particle);
    }

    // Add CSS for particle animation
    if (!document.querySelector('#particle-styles')) {
        const style = document.createElement('style');
        style.id = 'particle-styles';
        style.textContent = `
            @keyframes floatParticle {
                0% {
                    transform: translateY(100vh) translateX(0);
                    opacity: 0;
                }
                10% {
                    opacity: 1;
                }
                90% {
                    opacity: 1;
                }
                100% {
                    transform: translateY(-100px) translateX(${Math.random() * 200 - 100}px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Generate Random Clouds
function generateRandomClouds() {
    const cloudContainer = document.querySelector('.mountain-clouds');
    if (!cloudContainer) {
        console.log('Cloud container not found');
        return;
    }
    
    console.log('Generating clouds...');
    
    // Generate 2-4 random clouds
    const cloudCount = 2 + Math.floor(Math.random() * 3);
    console.log(`Creating ${cloudCount} clouds`);
    
    for (let i = 0; i < cloudCount; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'cloud';
        
        // Random cloud size
        const width = 80 + Math.random() * 60; // 80-140px wide
        const height = 25 + Math.random() * 20; // 25-45px tall
        
        // Random vertical position (lower in the section, above mountains)
        const topPosition = 30 + Math.random() * 25; // 30-55% from top (lower than before)
        
        // Random animation duration (25-35 seconds for full journey)
        const duration = 25 + Math.random() * 10;
        
        // Random animation delay (0-5 seconds)
        const delay = Math.random() * 5;
        
        // Set cloud styles with inline styles for debugging
        cloud.style.cssText = `
            width: ${width}px;
            height: ${height}px;
            top: ${topPosition}%;
            left: 100vw;
            position: absolute;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 50px;
            opacity: 1;
            animation: cloudMove ${duration}s linear infinite;
            animation-delay: ${delay}s;
            z-index: 5;
        `;
        
        // Add pseudo-elements for cloud shape
        const style = document.createElement('style');
        style.textContent = `
            .cloud:nth-child(${i + 1})::before {
                content: '';
                position: absolute;
                width: ${width * 0.5}px;
                height: ${width * 0.5}px;
                background: rgba(255, 255, 255, 0.15);
                border-radius: 50%;
                top: -${width * 0.2}px;
                left: ${width * 0.2}px;
            }
            .cloud:nth-child(${i + 1})::after {
                content: '';
                position: absolute;
                width: ${width * 0.7}px;
                height: ${width * 0.4}px;
                background: rgba(255, 255, 255, 0.15);
                border-radius: 50%;
                top: -${width * 0.15}px;
                right: ${width * 0.15}px;
            }
        `;
        document.head.appendChild(style);
        
        cloudContainer.appendChild(cloud);
        console.log(`Cloud ${i + 1} created:`, { width, height, topPosition, duration, delay });
        
        // Remove cloud after animation completes
        setTimeout(() => {
            if (cloud.parentNode) {
                cloud.remove();
                style.remove();
                console.log(`Cloud ${i + 1} removed`);
            }
        }, (duration + delay) * 1000);
    }
    
    // Generate new clouds periodically
    setTimeout(generateRandomClouds, 8000 + Math.random() * 7000); // Every 8-15 seconds
}

// Section Visibility Animation
function initSectionAnimations() {
    const sections = document.querySelectorAll('.section');
    
    const observerOptions = {
        threshold: 0.2, // Reduced from 0.3 for earlier trigger
        rootMargin: '0px 0px -50px 0px'
    };
    
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('section-visible');
                
                // Animate section title
                const sectionTitle = entry.target.querySelector('.section-title');
                if (sectionTitle) {
                    setTimeout(() => {
                        sectionTitle.classList.add('animate-in');
                    }, 200);
                }
                
                // Animate mountain layers for about section
                if (entry.target.id === 'about') {
                    const mountainLayers = entry.target.querySelectorAll('.mountain-layer');
                    mountainLayers.forEach((layer, index) => {
                        setTimeout(() => {
                            layer.style.opacity = '1';
                            layer.style.transform = 'translateY(0)';
                        }, index * 300 + 500);
                    });
                    
                    // Start generating random clouds immediately
                    console.log('About section visible, starting cloud generation');
                    setTimeout(() => {
                        generateRandomClouds();
                    }, 800);
                }
                
                // Animate content within the section
                const animatedElements = entry.target.querySelectorAll('.detail-item, .photo-container, .about-intro');
                animatedElements.forEach((el, index) => {
                    setTimeout(() => {
                        el.style.opacity = '1';
                        el.style.transform = 'translateY(0)';
                    }, (index + 1) * 200 + 400); // Start after title animation
                });
            } else {
                // Reset animations when leaving section
                entry.target.classList.remove('section-visible');
                
                const sectionTitle = entry.target.querySelector('.section-title');
                if (sectionTitle) {
                    sectionTitle.classList.remove('animate-in');
                }
                
                // Reset mountain animations
                if (entry.target.id === 'about') {
                    const mountainLayers = entry.target.querySelectorAll('.mountain-layer');
                    mountainLayers.forEach(layer => {
                        layer.style.opacity = '0';
                        layer.style.transform = 'translateY(50px)';
                    });
                    
                    // Clear clouds when leaving section
                    const cloudContainer = entry.target.querySelector('.mountain-clouds');
                    if (cloudContainer) {
                        cloudContainer.innerHTML = '';
                    }
                }
                
                const animatedElements = entry.target.querySelectorAll('.detail-item, .photo-container, .about-intro');
                animatedElements.forEach(el => {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(30px)';
                });
            }
        });
    }, observerOptions);
    
    sections.forEach(section => {
        sectionObserver.observe(section);
        
        // Set initial state for animated elements
        const animatedElements = section.querySelectorAll('.detail-item, .photo-container, .about-intro');
        animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        });
        
        // Set initial state for mountain elements
        if (section.id === 'about') {
            const mountainLayers = section.querySelectorAll('.mountain-layer');
            mountainLayers.forEach(layer => {
                layer.style.opacity = '0';
                layer.style.transform = 'translateY(50px)';
                layer.style.transition = 'opacity 1s ease, transform 1s ease';
            });
        }
    });
}

// Theme Toggle Functionality
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.querySelector('.theme-icon');
    const body = document.body;
    
    // Always default to dark theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    // Apply saved theme - default to dark
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
        themeIcon.textContent = '☀️';
    } else {
        body.classList.remove('light-theme');
        themeIcon.textContent = '🌙';
        // Ensure dark theme is default
        localStorage.setItem('theme', 'dark');
    }
    
    // Theme toggle event listener
    themeToggle.addEventListener('click', () => {
        const isLightTheme = body.classList.contains('light-theme');
        
        if (isLightTheme) {
            // Switch to dark theme
            body.classList.remove('light-theme');
            themeIcon.textContent = '🌙';
            localStorage.setItem('theme', 'dark');
        } else {
            // Switch to light theme
            body.classList.add('light-theme');
            themeIcon.textContent = '☀️';
            localStorage.setItem('theme', 'light');
        }
        
        // Add a nice transition effect
        body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            body.style.transition = '';
        }, 300);
    });
}

// Initialize theme toggle when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initThemeToggle();
});
