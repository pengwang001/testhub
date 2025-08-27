// Workflow Automation Central - Demo System
// This is a simplified demo version using localStorage for data persistence

class WorkflowAutomationCentral {
    constructor() {
        console.log('WorkflowAutomationCentral constructor called'); // Debug log
        
        try {
            this.workflows = [];
            this.nextId = 1;
            this.loadData();
            this.initializeEventListeners();
            this.updateDashboard();
            this.displayWorkflows();
            this.updateAnalytics();
            
            console.log('WorkflowAutomationCentral initialized successfully'); // Debug log
        } catch (error) {
            console.error('Error initializing WorkflowAutomationCentral:', error);
        }
    }

    // Load data from localStorage
    loadData() {
        const savedWorkflows = localStorage.getItem('workflowAutomationWorkflows');
        if (savedWorkflows) {
            this.workflows = JSON.parse(savedWorkflows);
            if (this.workflows.length > 0) {
                this.nextId = Math.max(...this.workflows.map(w => w.id)) + 1;
            }
        }
    }

    // Save data to localStorage
    saveData() {
        localStorage.setItem('workflowAutomationWorkflows', JSON.stringify(this.workflows));
    }

    // Initialize event listeners
    initializeEventListeners() {
        console.log('Initializing event listeners...'); // Debug log
        
        // Form submission
        const form = document.getElementById('workflowForm');
        if (form) {
            console.log('Form found, adding submit listener'); // Debug log
            form.addEventListener('submit', (e) => this.handleFormSubmission(e));
        } else {
            console.error('Form not found!'); // Debug log
        }

        // Add some sample data button (for demo purposes)
        this.addSampleDataButton();
        
        console.log('Event listeners initialized'); // Debug log
    }

    // Handle workflow form submission
    handleFormSubmission(e) {
        e.preventDefault();
        
        console.log('Form submission started'); // Debug log
        
        try {
            // Validate form data
            const workflowName = document.getElementById('workflowName').value.trim();
            const department = document.getElementById('department').value;
            const timeSpent = parseFloat(document.getElementById('timeSpent').value);
            const frequency = document.getElementById('frequency').value;
            const description = document.getElementById('description').value.trim();
            const potentialImpact = document.getElementById('potentialImpact').value;
            const submitterName = document.getElementById('submitterName').value.trim();
            
            // Check if required fields are filled
            if (!workflowName || !department || !timeSpent || !frequency || !description || !potentialImpact || !submitterName) {
                this.showMessage('Please fill in all required fields.', 'error');
                return;
            }
            
            const formData = {
                id: this.nextId++,
                name: workflowName,
                department: department,
                timeSpent: timeSpent,
                frequency: frequency,
                description: description,
                potentialImpact: potentialImpact,
                submitterName: submitterName,
                submissionDate: new Date().toISOString(),
                status: 'Submitted',
                scores: this.calculateScores(timeSpent, frequency, potentialImpact),
                priorityScore: 0,
                notes: '',
                lastUpdated: new Date().toISOString()
            };

            // Calculate priority score
            formData.priorityScore = this.calculatePriorityScore(formData.scores);
            
            console.log('Form data prepared:', formData); // Debug log
            
            // Add to workflows
            this.workflows.push(formData);
            this.saveData();
            
            console.log('Workflow saved, total workflows:', this.workflows.length); // Debug log
            
            // Update UI
            this.updateDashboard();
            this.displayWorkflows();
            this.updateAnalytics();
            
            // Show success message
            this.showMessage('Workflow submitted successfully! It will be evaluated by our AI system.', 'success');
            
            // Reset form
            document.getElementById('workflowForm').reset();
            
            // Switch to workflows tab to see the new submission
            setTimeout(() => showTab('workflows', null), 1500);
            
        } catch (error) {
            console.error('Error submitting workflow:', error);
            this.showMessage('Error submitting workflow. Please try again.', 'error');
        }
    }

    // Calculate AI evaluation scores (mock implementation)
    calculateScores(timeSpent, frequency, potentialImpact) {
        // Technical Feasibility (1-10)
        let technicalFeasibility = 7; // Base score
        if (timeSpent > 10) technicalFeasibility += 1;
        if (frequency === 'daily' || frequency === 'weekly') technicalFeasibility += 1;
        if (potentialImpact === 'high' || potentialImpact === 'critical') technicalFeasibility += 1;
        technicalFeasibility = Math.min(10, technicalFeasibility);

        // Business Impact (1-10)
        let businessImpact = 5; // Base score
        if (potentialImpact === 'low') businessImpact = 3;
        else if (potentialImpact === 'medium') businessImpact = 6;
        else if (potentialImpact === 'high') businessImpact = 8;
        else if (potentialImpact === 'critical') businessImpact = 10;

        // Scalability (1-10)
        let scalability = 6; // Base score
        if (frequency === 'daily') scalability += 2;
        else if (frequency === 'weekly') scalability += 1;
        if (timeSpent > 5) scalability += 1;
        if (potentialImpact === 'critical') scalability += 1;
        scalability = Math.min(10, scalability);

        return {
            technicalFeasibility,
            businessImpact,
            scalability
        };
    }

    // Calculate priority score
    calculatePriorityScore(scores) {
        // Priority Score = (Technical Feasibility × 0.3) + (Business Impact × 0.4) + (Scalability × 0.3)
        return Math.round(
            (scores.technicalFeasibility * 0.3) + 
            (scores.businessImpact * 0.4) + 
            (scores.scalability * 0.3)
        );
    }

    // Update workflow status (for demo purposes, this simulates automation team actions)
    updateWorkflowStatus(workflowId, newStatus, notes = '') {
        const workflow = this.workflows.find(w => w.id === workflowId);
        if (workflow) {
            workflow.status = newStatus;
            workflow.notes = notes;
            workflow.lastUpdated = new Date().toISOString();
            this.saveData();
            this.updateDashboard();
            this.displayWorkflows();
            this.updateAnalytics();
        }
    }

    // Update dashboard statistics
    updateDashboard() {
        const totalSubmissions = this.workflows.length;
        const inReview = this.workflows.filter(w => w.status === 'In Review').length;
        const prioritized = this.workflows.filter(w => w.status === 'Prioritized').length;
        const implemented = this.workflows.filter(w => w.status === 'Implemented').length;

        document.getElementById('totalSubmissions').textContent = totalSubmissions;
        document.getElementById('inReview').textContent = inReview;
        document.getElementById('prioritized').textContent = prioritized;
        document.getElementById('implemented').textContent = implemented;

        // Show top priority workflows
        this.displayTopWorkflows();
    }

    // Display top priority workflows on dashboard
    displayTopWorkflows() {
        const topWorkflowsContainer = document.getElementById('topWorkflows');
        const topWorkflows = this.workflows
            .filter(w => w.status !== 'Not Feasible')
            .sort((a, b) => b.priorityScore - a.priorityScore)
            .slice(0, 3);

        if (topWorkflows.length === 0) {
            topWorkflowsContainer.innerHTML = '<p style="color: #666; text-align: center;">No workflows submitted yet. Be the first to submit one!</p>';
            return;
        }

        let html = '';
        topWorkflows.forEach(workflow => {
            html += `
                <div class="workflow-card-clickable" onclick="workflowSystem.showWorkflowDetails(${workflow.id})" style="background: white; padding: 15px; border-radius: 10px; margin-bottom: 15px; border-left: 4px solid #667eea; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <strong>${workflow.name}</strong>
                        <span style="background: #667eea; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem;">
                            Score: ${workflow.priorityScore}
                        </span>
                    </div>
                    <div style="color: #666; font-size: 0.9rem;">
                        ${workflow.department} • ${workflow.frequency} • ${workflow.timeSpent}h
                    </div>
                    <div style="color: #999; font-size: 0.8rem; margin-top: 5px;">
                        Status: ${workflow.status}
                    </div>
                    <div style="color: #667eea; font-size: 0.8rem; margin-top: 8px; font-style: italic;">
                        Click to view details
                    </div>
                </div>
            `;
        });

        topWorkflowsContainer.innerHTML = html;
    }

    // Display all workflows
    displayWorkflows() {
        const workflowsContainer = document.getElementById('workflowsList');
        
        if (this.workflows.length === 0) {
            workflowsContainer.innerHTML = '<p style="color: #666; text-align: center;">No workflows found. Submit a new workflow to get started!</p>';
            return;
        }

        let html = '';
        this.workflows.forEach(workflow => {
            const statusClass = `status-${workflow.status.toLowerCase().replace(' ', '-')}`;
            
            html += `
                <div class="workflow-item">
                    <div class="workflow-header">
                        <div class="workflow-title">${workflow.name}</div>
                        <div class="workflow-status ${statusClass}">${workflow.status}</div>
                    </div>
                    
                    <div class="workflow-details">
                        <div class="detail-item">
                            <div class="detail-label">Department</div>
                            <div class="detail-value">${workflow.department}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Submitter</div>
                            <div class="detail-value">${workflow.submitterName}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Time Spent</div>
                            <div class="detail-value">${workflow.timeSpent}h ${workflow.frequency}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Submitted</div>
                            <div class="detail-value">${new Date(workflow.submissionDate).toLocaleDateString()}</div>
                        </div>
                    </div>
                    
                    <div class="workflow-scores">
                        <div class="score-item">
                            <div class="score-value">${workflow.scores.technicalFeasibility}</div>
                            <div class="score-label">Technical</div>
                        </div>
                        <div class="score-item">
                            <div class="score-value">${workflow.scores.businessImpact}</div>
                            <div class="score-label">Impact</div>
                        </div>
                        <div class="score-item">
                            <div class="score-value">${workflow.scores.scalability}</div>
                            <div class="score-label">Scalability</div>
                        </div>
                    </div>
                    
                    <div class="priority-score">
                        Priority Score: ${workflow.priorityScore}/10
                    </div>
                    
                    ${workflow.notes ? `<div style="margin-top: 15px; padding: 10px; background: #f8f9fa; border-radius: 8px; font-size: 0.9rem;"><strong>Notes:</strong> ${workflow.notes}</div>` : ''}
                    
                    <div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
                        ${this.getStatusActionButtons(workflow)}
                    </div>
                </div>
            `;
        });

        workflowsContainer.innerHTML = html;
        this.attachWorkflowActionListeners();
    }

    // Get status action buttons for automation team members
    getStatusActionButtons(workflow) {
        const buttons = [];
        
        if (workflow.status === 'Submitted') {
            buttons.push(`<button onclick="workflowSystem.updateWorkflowStatus(${workflow.id}, 'In Review', 'Under review by automation team')" style="background: #ff9800; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 0.8rem;">Mark In Review</button>`);
        }
        
        if (workflow.status === 'In Review') {
            buttons.push(`<button onclick="workflowSystem.updateWorkflowStatus(${workflow.id}, 'Prioritized', 'Approved for development')" style="background: #4caf50; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 0.8rem;">Approve</button>`);
            buttons.push(`<button onclick="workflowSystem.updateWorkflowStatus(${workflow.id}, 'Not Feasible', 'Not technically feasible at this time')" style="background: #f44336; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 0.8rem;">Reject</button>`);
        }
        
        if (workflow.status === 'Prioritized') {
            buttons.push(`<button onclick="workflowSystem.updateWorkflowStatus(${workflow.id}, 'In Development', 'Development started')" style="background: #9c27b0; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 0.8rem;">Start Development</button>`);
        }
        
        if (workflow.status === 'In Development') {
            buttons.push(`<button onclick="workflowSystem.updateWorkflowStatus(${workflow.id}, 'Implemented', 'Automation completed successfully')" style="background: #4caf50; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 0.8rem;">Mark Complete</button>`);
        }
        
        return buttons.join('');
    }

    // Attach event listeners to workflow action buttons
    attachWorkflowActionListeners() {
        // This is handled inline in the HTML for simplicity
    }

    // Filter workflows based on selected criteria
    filterWorkflows() {
        const statusFilter = document.getElementById('statusFilter').value;
        const deptFilter = document.getElementById('deptFilter').value;
        const sortFilter = document.getElementById('sortFilter').value;

        let filteredWorkflows = [...this.workflows];

        // Apply filters
        if (statusFilter) {
            filteredWorkflows = filteredWorkflows.filter(w => w.status === statusFilter);
        }
        if (deptFilter) {
            filteredWorkflows = filteredWorkflows.filter(w => w.department === deptFilter);
        }

        // Apply sorting
        switch (sortFilter) {
            case 'priority':
                filteredWorkflows.sort((a, b) => b.priorityScore - a.priorityScore);
                break;
            case 'date':
                filteredWorkflows.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate));
                break;
            case 'name':
                filteredWorkflows.sort((a, b) => a.name.localeCompare(b.name));
                break;
        }

        this.displayFilteredWorkflows(filteredWorkflows);
    }

    // Display filtered workflows
    displayFilteredWorkflows(filteredWorkflows) {
        const workflowsContainer = document.getElementById('workflowsList');
        
        if (filteredWorkflows.length === 0) {
            workflowsContainer.innerHTML = '<p style="color: #666; text-align: center;">No workflows match the selected criteria.</p>';
            return;
        }

        let html = '';
        filteredWorkflows.forEach(workflow => {
            const statusClass = `status-${workflow.status.toLowerCase().replace(' ', '-')}`;
            
            html += `
                <div class="workflow-item">
                    <div class="workflow-header">
                        <div class="workflow-title">${workflow.name}</div>
                        <div class="workflow-status ${statusClass}">${workflow.status}</div>
                    </div>
                    
                    <div class="workflow-details">
                        <div class="detail-item">
                            <div class="detail-label">Department</div>
                            <div class="detail-value">${workflow.department}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Submitter</div>
                            <div class="detail-value">${workflow.submitterName}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Time Spent</div>
                            <div class="detail-value">${workflow.timeSpent}h ${workflow.frequency}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Submitted</div>
                            <div class="detail-value">${new Date(workflow.submissionDate).toLocaleDateString()}</div>
                        </div>
                    </div>
                    
                    <div class="workflow-scores">
                        <div class="score-item">
                            <div class="score-value">${workflow.scores.technicalFeasibility}</div>
                            <div class="score-label">Technical</div>
                        </div>
                        <div class="score-item">
                            <div class="score-value">${workflow.scores.businessImpact}</div>
                            <div class="score-label">Impact</div>
                        </div>
                        <div class="score-item">
                            <div class="score-value">${workflow.scores.scalability}</div>
                            <div class="score-label">Scalability</div>
                        </div>
                    </div>
                    
                    <div class="priority-score">
                        Priority Score: ${workflow.priorityScore}/10
                    </div>
                    
                    ${workflow.notes ? `<div style="margin-top: 15px; padding: 10px; background: #f8f9fa; border-radius: 8px; font-size: 0.9rem;"><strong>Notes:</strong> ${workflow.notes}</div>` : ''}
                    
                    <div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
                        ${this.getStatusActionButtons(workflow)}
                    </div>
                </div>
            `;
        });

        workflowsContainer.innerHTML = html;
    }

    // Update analytics
    updateAnalytics() {
        this.updateDepartmentChart();
        this.updateMonthlyChart();
        this.updateTimeSavings();
    }

    // Update department chart
    updateDepartmentChart() {
        const deptChart = document.getElementById('deptChart');
        const deptCounts = {};
        
        this.workflows.forEach(workflow => {
            deptCounts[workflow.department] = (deptCounts[workflow.department] || 0) + 1;
        });

        if (Object.keys(deptCounts).length === 0) {
            deptChart.innerHTML = '<div style="color: #666;">No data available</div>';
            return;
        }

        let html = '<div style="width: 100%;">';
        Object.entries(deptCounts).forEach(([dept, count]) => {
            const percentage = Math.round((count / this.workflows.length) * 100);
            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 8px; background: #f8f9fa; border-radius: 8px;">
                    <span style="font-weight: 500;">${dept}</span>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="background: #667eea; height: 20px; width: ${percentage * 2}px; border-radius: 10px;"></div>
                        <span style="font-weight: bold; color: #667eea;">${count}</span>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        deptChart.innerHTML = html;
    }

    // Update monthly chart
    updateMonthlyChart() {
        const monthlyChart = document.getElementById('monthlyChart');
        const monthlyCounts = {};
        
        this.workflows.forEach(workflow => {
            const month = new Date(workflow.submissionDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
        });

        if (Object.keys(monthlyCounts).length === 0) {
            monthlyChart.innerHTML = '<div style="color: #666;">No data available</div>';
            return;
        }

        const months = Object.keys(monthlyCounts).sort((a, b) => new Date(a) - new Date(b));
        const maxCount = Math.max(...Object.values(monthlyCounts));

        let html = '<div style="display: flex; align-items: end; justify-content: space-around; height: 100%; padding: 20px 0;">';
        months.forEach(month => {
            const count = monthlyCounts[month];
            const height = (count / maxCount) * 120;
            html += `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
                    <div style="background: #667eea; width: 30px; height: ${height}px; border-radius: 4px;"></div>
                    <span style="font-size: 0.8rem; color: #666;">${month}</span>
                    <span style="font-weight: bold; color: #667eea;">${count}</span>
                </div>
            `;
        });
        html += '</div>';
        monthlyChart.innerHTML = html;
    }

    // Update time savings calculation
    updateTimeSavings() {
        const timeSavings = document.getElementById('timeSavings');
        
        if (this.workflows.length === 0) {
            timeSavings.innerHTML = '<p style="color: #666; text-align: center;">No data available</p>';
            return;
        }

        const totalTimeSpent = this.workflows.reduce((sum, w) => sum + w.timeSpent, 0);
        const implementedWorkflows = this.workflows.filter(w => w.status === 'Implemented');
        const potentialSavings = implementedWorkflows.reduce((sum, w) => {
            let multiplier = 1;
            if (w.frequency === 'daily') multiplier = 260; // Working days per year
            else if (w.frequency === 'weekly') multiplier = 52;
            else if (w.frequency === 'monthly') multiplier = 12;
            else if (w.frequency === 'quarterly') multiplier = 4;
            else if (w.frequency === 'annually') multiplier = 1;
            
            return sum + (w.timeSpent * multiplier * 0.8); // Assume 80% time savings
        }, 0);

        const annualSavings = potentialSavings;
        const monthlySavings = annualSavings / 12;

        let html = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 15px;">
                    <div style="font-size: 2rem; font-weight: bold; color: #667eea;">${totalTimeSpent.toFixed(1)}h</div>
                    <div style="color: #666; font-size: 0.9rem;">Total Time Currently Spent</div>
                </div>
                <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 15px;">
                    <div style="font-size: 2rem; font-weight: bold; color: #4caf50;">${annualSavings.toFixed(1)}h</div>
                    <div style="color: #666; font-size: 0.9rem;">Annual Time Savings</div>
                </div>
                <div style="text-align: center; padding: 20px; background: #f8f9fa; border-radius: 15px;">
                    <div style="font-size: 2rem; font-weight: bold; color: #ff9800;">${monthlySavings.toFixed(1)}h</div>
                    <div style="color: #666; font-size: 0.9rem;">Monthly Time Savings</div>
                </div>
            </div>
        `;

        timeSavings.innerHTML = html;
    }

    // Show workflow details modal
    showWorkflowDetails(workflowId) {
        const workflow = this.workflows.find(w => w.id === workflowId);
        if (!workflow) {
            this.showMessage('Workflow not found.', 'error');
            return;
        }

        // Create modal HTML
        const modalHTML = `
            <div id="workflowModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px;">
                <div style="background: white; border-radius: 20px; max-width: 800px; width: 100%; max-height: 90vh; overflow-y: auto; position: relative;">
                    <div style="padding: 30px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
                            <h2 style="color: #333; margin: 0;">${workflow.name}</h2>
                            <button onclick="document.getElementById('workflowModal').remove()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #666; padding: 5px;">&times;</button>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 25px;">
                            <div>
                                <h3 style="color: #667eea; margin-bottom: 15px; font-size: 1.1rem;">Basic Information</h3>
                                <div style="margin-bottom: 10px;">
                                    <strong>Department:</strong> ${workflow.department}
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Submitter:</strong> ${workflow.submitterName}
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Time Spent:</strong> ${workflow.timeSpent}h ${workflow.frequency}
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Potential Impact:</strong> ${workflow.potentialImpact.charAt(0).toUpperCase() + workflow.potentialImpact.slice(1)}
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Submitted:</strong> ${new Date(workflow.submissionDate).toLocaleDateString()}
                                </div>
                                <div style="margin-bottom: 10px;">
                                    <strong>Status:</strong> 
                                    <span style="padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; background: ${this.getStatusColor(workflow.status)}; color: white;">
                                        ${workflow.status}
                                    </span>
                                </div>
                            </div>
                            
                            <div>
                                <h3 style="color: #667eea; margin-bottom: 15px; font-size: 1.1rem;">AI Evaluation Scores</h3>
                                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 20px;">
                                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                                        <div style="font-size: 1.5rem; font-weight: bold; color: #667eea;">${workflow.scores.technicalFeasibility}</div>
                                        <div style="font-size: 0.8rem; color: #666;">Technical</div>
                                    </div>
                                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                                        <div style="font-size: 1.5rem; font-weight: bold; color: #667eea;">${workflow.scores.businessImpact}</div>
                                        <div style="font-size: 0.8rem; color: #666;">Impact</div>
                                    </div>
                                    <div style="text-align: center; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                                        <div style="font-size: 1.5rem; font-weight: bold; color: #667eea;">${workflow.scores.scalability}</div>
                                        <div style="font-size: 0.8rem; color: #666;">Scalability</div>
                                    </div>
                                </div>
                                <div style="text-align: center; padding: 15px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 10px;">
                                    <div style="font-size: 1.5rem; font-weight: bold;">Priority Score: ${workflow.priorityScore}/10</div>
                                </div>
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 25px;">
                            <h3 style="color: #667eea; margin-bottom: 15px; font-size: 1.1rem;">Description</h3>
                            <p style="line-height: 1.6; color: #555;">${workflow.description}</p>
                        </div>
                        
                        ${workflow.notes ? `
                            <div style="margin-bottom: 25px;">
                                <h3 style="color: #667eea; margin-bottom: 15px; font-size: 1.1rem;">Notes</h3>
                                <p style="line-height: 1.6; color: #555; padding: 15px; background: #f8f9fa; border-radius: 10px;">${workflow.notes}</p>
                            </div>
                        ` : ''}
                        
                        <div style="display: flex; gap: 15px; justify-content: center;">
                            ${this.getStatusActionButtons(workflow)}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal to page
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // Get status color for styling
    getStatusColor(status) {
        const colors = {
            'Submitted': '#1976d2',
            'In Review': '#f57c00',
            'Prioritized': '#388e3c',
            'In Development': '#7b1fa2',
            'Implemented': '#388e3c',
            'Not Feasible': '#d32f2f'
        };
        return colors[status] || '#667eea';
    }

    // Show message to user
    showMessage(message, type = 'success') {
        const messageContainer = document.getElementById('submitMessage');
        messageContainer.innerHTML = `<div class="message ${type}">${message}</div>`;
        
        setTimeout(() => {
            messageContainer.innerHTML = '';
        }, 5000);
    }

    // Add sample data button for demo purposes
    addSampleDataButton() {
        const dashboard = document.getElementById('dashboard');
        const sampleButton = document.createElement('button');
        sampleButton.innerHTML = '<i class="fas fa-magic"></i> Add Sample Data';
        sampleButton.style.cssText = `
            background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 25px;
            cursor: pointer;
            font-size: 0.9rem;
            font-weight: 600;
            margin-top: 20px;
            transition: all 0.3s ease;
        `;
        sampleButton.onclick = () => this.addSampleData();
        
        const topWorkflowsCard = dashboard.querySelector('.dashboard-card:last-child');
        topWorkflowsCard.appendChild(sampleButton);
    }

    // Add sample data for demonstration
    addSampleData() {
        const sampleWorkflows = [
            {
                id: this.nextId++,
                name: "Invoice Processing Automation",
                department: "Finance",
                timeSpent: 8,
                frequency: "weekly",
                description: "Currently manually processing 50+ invoices per week, checking data accuracy, and entering into accounting system. High potential for OCR and validation automation.",
                potentialImpact: "high",
                submitterName: "Sarah Johnson",
                submissionDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                status: "Prioritized",
                scores: { technicalFeasibility: 8, businessImpact: 9, scalability: 8 },
                priorityScore: 8,
                notes: "Approved for development. OCR integration planned for Q1.",
                lastUpdated: new Date().toISOString()
            },
            {
                id: this.nextId++,
                name: "Employee Onboarding Workflow",
                department: "HR",
                timeSpent: 12,
                frequency: "weekly",
                description: "Manual process of setting up new employee accounts, access permissions, and training schedules. Can be automated with HRIS integration.",
                potentialImpact: "medium",
                submitterName: "Mike Chen",
                submissionDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
                status: "In Development",
                scores: { technicalFeasibility: 7, businessImpact: 7, scalability: 8 },
                priorityScore: 7,
                notes: "Development in progress. API integration with Workday completed.",
                lastUpdated: new Date().toISOString()
            },
            {
                id: this.nextId++,
                name: "Social Media Content Scheduling",
                department: "Marketing",
                timeSpent: 6,
                frequency: "daily",
                description: "Manual posting across multiple social platforms. Can be automated with content calendar and scheduling tools.",
                potentialImpact: "medium",
                submitterName: "Emily Rodriguez",
                submissionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                status: "Implemented",
                scores: { technicalFeasibility: 9, businessImpact: 6, scalability: 7 },
                priorityScore: 7,
                notes: "Successfully implemented using Buffer API. 90% time savings achieved.",
                lastUpdated: new Date().toISOString()
            },
            {
                id: this.nextId++,
                name: "Customer Support Ticket Routing",
                department: "Operations",
                timeSpent: 4,
                frequency: "daily",
                description: "Manual categorization and routing of support tickets. AI can analyze content and route to appropriate teams automatically.",
                potentialImpact: "high",
                submitterName: "David Kim",
                submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                status: "In Review",
                scores: { technicalFeasibility: 8, businessImpact: 8, scalability: 9 },
                priorityScore: 8,
                notes: "Under technical review. NLP model evaluation in progress.",
                lastUpdated: new Date().toISOString()
            }
        ];

        this.workflows.push(...sampleWorkflows);
        this.saveData();
        this.updateDashboard();
        this.displayWorkflows();
        this.updateAnalytics();
        
        this.showMessage('Sample data added successfully! Check the dashboard and workflows tabs.', 'success');
    }
}

// Tab navigation function
function showTab(tabName, event) {
    // Hide all content areas
    const contentAreas = document.querySelectorAll('.content-area');
    contentAreas.forEach(area => area.classList.remove('active'));
    
    // Remove active class from all nav tabs
    const navTabs = document.querySelectorAll('.nav-tab');
    navTabs.forEach(tab => tab.classList.remove('active'));
    
    // Show selected content area
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to selected nav tab if event is provided
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

// Filter workflows function (called from HTML)
function filterWorkflows() {
    workflowSystem.filterWorkflows();
}

// Test function for debugging
function testWorkflowSubmission() {
    console.log('Test submission button clicked');
    
    if (typeof workflowSystem === 'undefined') {
        console.error('WorkflowSystem is not defined!');
        alert('Error: WorkflowSystem is not initialized. Check console for details.');
        return;
    }
    
    console.log('WorkflowSystem is defined:', workflowSystem);
    console.log('Current workflows count:', workflowSystem.workflows.length);
    
    // Test creating a sample workflow
    const testWorkflow = {
        id: workflowSystem.nextId++,
        name: "Test Workflow - " + new Date().toLocaleTimeString(),
        department: "IT",
        timeSpent: 5,
        frequency: "weekly",
        description: "This is a test workflow for debugging purposes.",
        potentialImpact: "medium",
        submitterName: "Debug User",
        submissionDate: new Date().toISOString(),
        status: 'Submitted',
        scores: { technicalFeasibility: 7, businessImpact: 6, scalability: 7 },
        priorityScore: 7,
        notes: 'Test submission',
        lastUpdated: new Date().toISOString()
    };
    
    workflowSystem.workflows.push(testWorkflow);
    workflowSystem.saveData();
    workflowSystem.updateDashboard();
    workflowSystem.displayWorkflows();
    workflowSystem.updateAnalytics();
    
    alert('Test workflow added successfully! Check the workflows tab and dashboard.');
    console.log('Test workflow added:', testWorkflow);
}

// Initialize the system when page loads
let workflowSystem;
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded'); // Debug log
    try {
        workflowSystem = new WorkflowAutomationCentral();
        console.log('WorkflowSystem created:', workflowSystem); // Debug log
    } catch (error) {
        console.error('Error creating WorkflowSystem:', error);
    }
});
