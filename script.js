document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const initialSpeedSlider = document.getElementById('initialSpeed');
    const initialSpeedValue = document.getElementById('initialSpeedValue');
    const realizationPointSlider = document.getElementById('realizationPoint');
    const realizationPointValue = document.getElementById('realizationPointValue');
    const totalDistanceInput = document.getElementById('totalDistance');
    const plannedTimeInput = document.getElementById('plannedTime');
    const speedLimitInput = document.getElementById('speedLimit');

    const statusValue = document.getElementById('statusValue');
    const initialEtaValue = document.getElementById('initialEtaValue');
    const timeAtRealizationValue = document.getElementById('timeAtRealizationValue');
    const requiredSpeedValue = document.getElementById('requiredSpeedValue');
    const requiredSpeedDisplay = document.getElementById('required-speed-display');
    const criticalPointValue = document.getElementById('criticalPointValue');
    const criticalPointDisplay = document.getElementById('critical-point-display');

    const car = document.getElementById('car');
    const realizationMarker = document.getElementById('realizationMarker');
    const criticalMarker = document.getElementById('criticalMarker');
    const trackEndLabel = document.getElementById('track-end-label');

    const calculateCriticalPointBtn = document.getElementById('calculateCriticalPoint');

    // --- Chart.js Setup ---
    const ctx = document.createElement('canvas');
    document.getElementById('graph-container').innerHTML = '';
    document.getElementById('graph-container').appendChild(ctx);
    
    const simulationChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Speed (km/h)',
                data: [],
                backgroundColor: ['#3498db', '#3498db'],
                borderColor: ['#2980b9', '#2980b9'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Journey Phase'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Speed (km/h)'
                    },
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });

    // --- Main Simulation Logic ---
    function updateSimulation() {
        // 1. Read input values
        const initialSpeed = parseFloat(initialSpeedSlider.value);
        const totalDistance = parseFloat(totalDistanceInput.value);
        const plannedTime = parseFloat(plannedTimeInput.value);
        const realizationPoint = parseFloat(realizationPointSlider.value);
        const speedLimit = parseFloat(speedLimitInput.value);

        // Update slider display values
        initialSpeedValue.textContent = initialSpeed;
        realizationPointValue.textContent = realizationPoint;
        realizationPointSlider.max = totalDistance; // Ensure slider max is current distance
        trackEndLabel.textContent = `End (${totalDistance}km)`;


        // 2. Perform calculations
        const plannedTimeHours = plannedTime / 60;
        const initialEtaMinutes = (totalDistance / initialSpeed) * 60;

        const timeAtRealization = (realizationPoint / initialSpeed) * 60;
        const distanceRemaining = totalDistance - realizationPoint;
        const timeRemaining = plannedTime - timeAtRealization;

        let requiredSpeed = 0;
        if (timeRemaining > 0 && distanceRemaining > 0) {
            requiredSpeed = distanceRemaining / (timeRemaining / 60);
        }

        // 3. Update Dashboard
        initialEtaValue.textContent = initialEtaMinutes.toFixed(1);
        timeAtRealizationValue.textContent = timeAtRealization.toFixed(1);

        if (requiredSpeed <= 0) {
            statusValue.textContent = 'IMPOSSIBLE (Time Up)';
            statusValue.style.color = '#c0392b';
            requiredSpeedValue.textContent = 'N/A';
            requiredSpeedDisplay.classList.add('warning');
        } else if (requiredSpeed > speedLimit) {
            statusValue.textContent = 'LATE (Speed Limit Exceeded)';
            statusValue.style.color = '#e74c3c';
            requiredSpeedDisplay.classList.add('warning');
            requiredSpeedValue.textContent = requiredSpeed.toFixed(1);
        } else {
            statusValue.textContent = 'ON TIME';
            statusValue.style.color = '#27ae60';
            requiredSpeedDisplay.classList.remove('warning');
            requiredSpeedValue.textContent = requiredSpeed.toFixed(1);
        }
        
        if (realizationPoint === 0) {
             const speedRequired = totalDistance / (plannedTime/60);
             if (speedRequired > speedLimit) {
                statusValue.textContent = 'IMPOSSIBLE (Exceeds speed limit)';
                statusValue.style.color = '#c0392b';
             } else {
                statusValue.textContent = 'ON TIME (If speed is ' + speedRequired.toFixed(1) + ' km/h)';
                statusValue.style.color = '#27ae60';
             }
        }


        // 4. Update Visual Track
        car.style.left = `${(realizationPoint / totalDistance) * 100}%`;
        realizationMarker.style.left = `${(realizationPoint / totalDistance) * 100}%`;
        criticalMarker.style.display = 'none'; // Hide by default

        // 5. Update Graph
        updateGraph(initialSpeed, realizationPoint, totalDistance, requiredSpeed, speedLimit);
    }

    // --- Graph Update Logic ---
    function updateGraph(initialSpeed, realizationPoint, totalDistance, requiredSpeed, speedLimit) {
        simulationChart.data.labels = [
            `Phase 1 (0 - ${realizationPoint} km)`,
            `Phase 2 (${realizationPoint} - ${totalDistance} km)`
        ];
        
        simulationChart.data.datasets[0].data = [initialSpeed, requiredSpeed > 0 ? requiredSpeed : 0];

        const requiredSpeedColor = requiredSpeed > speedLimit ? '#e74c3c' : '#3498db';
        simulationChart.data.datasets[0].backgroundColor = ['#3498db', requiredSpeedColor];
        simulationChart.data.datasets[0].borderColor = ['#2980b9', requiredSpeed > speedLimit ? '#c0392b' : '#2980b9'];

        simulationChart.update();
    }


    // --- Critical Point Calculation ---
    function calculateCriticalPoint() {
        const totalDistance = parseFloat(totalDistanceInput.value);
        const plannedTime = parseFloat(plannedTimeInput.value);
        const initialSpeed = parseFloat(initialSpeedSlider.value);
        const speedLimit = parseFloat(speedLimitInput.value);

        // Time required for the second leg at max speed
        // To avoid division by zero if initialSpeed is same as speedlimit
        if (speedLimit - initialSpeed === 0) {
             criticalPointValue.textContent = 'N/A (Speed limit is same as initial)';
             return;
        }
        
        const timeForLeg2 = (plannedTime / 60) - (totalDistance - (initialSpeed * (plannedTime/60)))/ (speedLimit - initialSpeed);
        const criticalDist = initialSpeed * timeForLeg2;


        if (criticalDist > 0 && criticalDist < totalDistance) {
            criticalPointValue.textContent = `${criticalDist.toFixed(1)} km`;
            criticalMarker.style.left = `${(criticalDist / totalDistance) * 100}%`;
            criticalMarker.style.display = 'block';
        } else {
            criticalPointValue.textContent = 'N/A (Not possible)';
            criticalMarker.style.display = 'none';
        }
    }


    // --- Event Listeners ---
    initialSpeedSlider.addEventListener('input', updateSimulation);
    realizationPointSlider.addEventListener('input', updateSimulation);
    totalDistanceInput.addEventListener('input', updateSimulation);
    plannedTimeInput.addEventListener('input', updateSimulation);
    speedLimitInput.addEventListener('input', updateSimulation);
    calculateCriticalPointBtn.addEventListener('click', calculateCriticalPoint);

    // --- Initial Call ---
    updateSimulation();
});