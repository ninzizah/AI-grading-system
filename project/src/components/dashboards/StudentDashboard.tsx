import React, { useState } from 'react';
import { BookOpen, CheckCircle, Clock, TrendingUp, Upload, FileText, Brain, Sparkles } from 'lucide-react';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [fileContents, setFileContents] = useState<string[]>([]);

  const stats = [
    { label: 'Completed Tests', value: '12', icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Average Score', value: '85%', icon: TrendingUp, color: 'bg-blue-500' },
    { label: 'Pending Tests', value: '3', icon: Clock, color: 'bg-orange-500' },
    { label: 'Study Sessions', value: '24', icon: BookOpen, color: 'bg-purple-500' }
  ];

  const recentTests = [
    { id: 1, subject: 'Mathematics', score: '85%', date: '2024-01-15', status: 'Completed' },
    { id: 2, subject: 'Physics', score: '92%', date: '2024-01-14', status: 'Completed' },
    { id: 3, subject: 'Chemistry', score: '78%', date: '2024-01-13', status: 'Completed' }
  ];

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedFiles(files);
    
    // Read file contents
    const contents: string[] = [];
    for (const file of files) {
      try {
        const text = await file.text();
        contents.push(text);
      } catch (error) {
        console.error('Error reading file:', error);
        contents.push('');
      }
    }
    setFileContents(contents);
  };

  const handleProcessFiles = async () => {
    if (uploadedFiles.length === 0) {
      alert('Please select files to upload first');
      return;
    }
    
    if (!selectedSubject) {
      alert('Please select a subject first');
      return;
    }
    
    setIsProcessing(true);
    setSelectedResult(null); // Clear previous results
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Process actual file content
      const content = fileContents[0] || '';
      const fileName = uploadedFiles[0]?.name || 'Questionnaire';
      
      // Parse Q/A format for students (no student answers)
      const lines = content.split('\n').filter(line => line.trim());
      const questions = [];
      let currentQuestion = null;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        // Parse Q: format
        if (line.startsWith('Q:')) {
          if (currentQuestion) {
            questions.push(currentQuestion);
          }
          
          currentQuestion = {
            questionNumber: questions.length + 1,
            question: line.substring(2).trim(),
            options: [],
            correctAnswer: '',
            explanation: `Correct answer explanation for: ${line.substring(2, 50).trim()}...`
          };
        }
        // Parse [A], [B], [C], [D] options
        else if (line.match(/^\[([A-D])\]/)) {
          if (currentQuestion) {
            const optionLetter = line.match(/^\[([A-D])\]/)[1];
            const optionText = line.substring(3).trim();
            currentQuestion.options.push({
              letter: optionLetter,
              text: optionText,
              full: `[${optionLetter}] ${optionText}`
            });
            // For demo, assume first option is correct
            if (!currentQuestion.correctAnswer) {
              currentQuestion.correctAnswer = optionLetter;
            }
          }
        }
      }
      
      // Add last question
      if (currentQuestion) {
        questions.push(currentQuestion);
      }
      
      // If no questions found, create default structure
      if (questions.length === 0) {
        for (let q = 1; q <= 5; q++) {
          questions.push({
            questionNumber: q,
            question: `Question ${q} from ${fileName}`,
            options: [
              { letter: 'A', text: 'Option 1', full: '[A] Option 1' },
              { letter: 'B', text: 'Option 2', full: '[B] Option 2' },
              { letter: 'C', text: 'Option 3', full: '[C] Option 3' },
              { letter: 'D', text: 'Option 4', full: '[D] Option 4' }
            ],
            correctAnswer: 'A',
            explanation: `Correct answer explanation for question ${q} from your uploaded file.`
          });
        }
      }
      
      const generatedAnswers = {
        fileName: fileName,
        totalQuestions: questions.length,
        subject: selectedSubject,
        questions: questions
      };
      
      setSelectedResult(generatedAnswers);
      setUploadedFiles([]);
    } catch (error) {
      alert('Error processing files. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleViewDetails = (result: any) => {
    setSelectedResult({
      ...result,
      detailedFeedback: 'This is a comprehensive analysis of your performance. The AI has evaluated your answers based on accuracy, completeness, and understanding of key concepts.',
      strengths: ['Clear understanding of basic concepts', 'Good problem-solving approach', 'Neat presentation'],
      improvements: ['Include more detailed explanations', 'Show working steps clearly', 'Review advanced topics'],
      timeSpent: '45 minutes',
      difficulty: 'Medium',
      topics: ['Algebra', 'Geometry', 'Statistics']
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Dashboard</h1>
        <p className="text-gray-600">Practice tests and view your academic progress</p>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-8">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'practice', label: 'Practice Tests' },
            { id: 'results', label: 'My Results' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className={`${stat.color} rounded-lg p-3`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Test Results */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Test Results</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentTests.map((test) => (
                    <tr key={test.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{test.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          {test.score}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{test.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {test.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'practice' && (
        <div className="space-y-6">
          {/* Upload Questionnaire Files with File Display */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-6">
              <FileText className="w-8 h-8 text-green-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Upload Questionnaire Files</h2>
            </div>
            
            {/* File Upload Area */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-green-400 transition-colors">
              <Upload className="mx-auto h-16 w-16 text-gray-400 mb-6" />
              <p className="text-lg text-gray-600 mb-2">Drop your questionnaire files here</p>
              <p className="text-sm text-gray-500 mb-6">Supports PDF, DOC, DOCX, and TXT files</p>
              <input 
                type="file" 
                className="hidden" 
                id="questionnaire-files" 
                accept=".pdf,.doc,.docx,.txt" 
                multiple 
                onChange={handleFileUpload}
              />
              <label htmlFor="questionnaire-files" className="cursor-pointer bg-green-600 text-white px-6 py-3 rounded-lg text-lg font-medium hover:bg-green-700 transition-colors">
                Choose Files
              </label>
            </div>
            
            {/* Display Selected Files */}
            {uploadedFiles.length > 0 && (
              <div className="mt-6">
                {/* Subject Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Subject</label>
                  <select 
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Choose Subject...</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="English">English</option>
                    <option value="History">History</option>
                    <option value="Geography">Geography</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="General Knowledge">General Knowledge</option>
                  </select>
                </div>
                
                <h3 className="text-lg font-medium text-gray-900 mb-4">Selected Files:</h3>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center">
                        <FileText className="w-5 h-5 text-gray-400 mr-3" />
                        <span className="text-sm font-medium text-gray-700">{file.name}</span>
                        <span className="text-xs text-gray-500 ml-2">({(file.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <button
                        onClick={() => setUploadedFiles(files => files.filter((_, i) => i !== index))}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                
                {/* Process Files Button */}
                <div className="mt-6 text-center">
                  <button
                    onClick={handleProcessFiles}
                    disabled={isProcessing}
                    className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {isProcessing ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        Processing Files...
                      </div>
                    ) : (
                      'Generate AI Answers'
                    )}
                  </button>
                </div>
              </div>
            )}
            
            <p className="text-sm text-gray-500 mt-4 text-center">
              AI will automatically generate answers and explanations for your questions
            </p>
          </div>
        </div>
      )}

      {activeTab === 'results' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">My Test Results</h3>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {[
                    { name: 'Midterm Exam', subject: 'Mathematics', score: 85, grade: 'A', date: '2024-01-15' },
                    { name: 'Quiz 3', subject: 'Physics', score: 92, grade: 'A+', date: '2024-01-14' },
                    { name: 'Assignment 2', subject: 'Chemistry', score: 78, grade: 'B+', date: '2024-01-13' }
                  ].map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{result.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{result.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{result.score}/100</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          {result.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{result.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button 
                          onClick={() => handleViewDetails(result)}
                          className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      
      {/* Detailed Results Modal */}
      {selectedResult && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedResult.questions ? 'AI Generated Answers' : 'Detailed Test Results'}
              </h2>
              <button
                onClick={() => setSelectedResult(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* AI Generated Answers View */}
            {selectedResult.questions && (
              <div className="space-y-6">
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <h3 className="font-semibold text-blue-900 mb-2">Questionnaire Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <p><span className="font-medium">File:</span> {selectedResult.fileName}</p>
                    <p><span className="font-medium">Subject:</span> {selectedResult.subject}</p>
                    <p><span className="font-medium">Total Questions:</span> {selectedResult.totalQuestions}</p>
                    <p><span className="font-medium">University:</span> <span className="text-blue-600 font-medium">Mount Kigali University</span></p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Questions and Correct Answers:</h3>
                  {selectedResult.questions.map((q: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="mb-3">
                        <h4 className="font-medium text-gray-900 mb-2">
                          Q: {q.question}
                        </h4>
                        <div className="space-y-2 mb-3">
                          {q.options.map((option: any, optIndex: number) => (
                            <div 
                              key={optIndex} 
                              className={`p-2 rounded text-sm ${
                                option.letter === q.correctAnswer 
                                  ? 'bg-green-100 text-green-800 font-medium border-2 border-green-300' 
                                  : 'bg-gray-50 text-gray-700'
                              }`}
                            >
                              {option.full}
                            </div>
                          ))}
                        </div>
                        <div className="bg-green-50 border-l-4 border-green-400 p-3">
                          <p className="text-sm">
                            <span className="font-medium text-green-800">Correct Answer:</span> 
                            <span className="text-green-700 ml-2">[{q.correctAnswer}]</span>
                          </p>
                          <p className="text-sm text-green-700 mt-1">
                            <span className="font-medium">Explanation:</span> {q.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 flex justify-end">
                  <button
                    onClick={() => setSelectedResult(null)}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
            
            {/* Original Test Results View */}
            {!selectedResult.questions && (
            <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">Test Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Test Name:</span> {selectedResult.name}</p>
                  <p><span className="font-medium">Subject:</span> {selectedResult.subject}</p>
                  <p><span className="font-medium">Date:</span> {selectedResult.date}</p>
                  <p><span className="font-medium">Time Spent:</span> {selectedResult.timeSpent}</p>
                  <p><span className="font-medium">Difficulty:</span> {selectedResult.difficulty}</p>
                </div>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-900 mb-2">Performance Summary</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Score:</span> {selectedResult.score}/100</p>
                  <p><span className="font-medium">Grade:</span> {selectedResult.grade}</p>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Progress</span>
                      <span>{selectedResult.score}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${selectedResult.score}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">AI Feedback</h3>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedResult.detailedFeedback}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-green-900 mb-3">Strengths</h3>
                  <ul className="space-y-2">
                    {selectedResult.strengths.map((strength: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <svg className="w-5 h-5 text-green-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm text-gray-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-semibold text-orange-900 mb-3">Areas for Improvement</h3>
                  <ul className="space-y-2">
                    {selectedResult.improvements.map((improvement: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <svg className="w-5 h-5 text-orange-600 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm text-gray-700">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Topics Covered</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedResult.topics.map((topic: string, index: number) => (
                    <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setSelectedResult(null)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
            </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}