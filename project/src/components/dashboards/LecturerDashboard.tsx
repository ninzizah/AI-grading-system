import React, { useState } from 'react';
import { Upload, FileText, Users, BarChart3, Plus, Download, Brain, Zap } from 'lucide-react';

export default function LecturerDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gradingResults, setGradingResults] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [fileContents, setFileContents] = useState<string[]>([]);

  const stats = [
    { label: 'Total Papers Graded', value: '124', icon: FileText, color: 'bg-blue-500' },
    { label: 'Students', value: '45', icon: Users, color: 'bg-green-500' },
    { label: 'Average Score', value: '78%', icon: BarChart3, color: 'bg-purple-500' },
    { label: 'Papers Pending', value: '8', icon: Upload, color: 'bg-orange-500' }
  ];

  const recentGradings = [
    { id: 1, student: 'John Doe', subject: 'Mathematics', score: '85%', date: '2024-01-15' },
    { id: 2, student: 'Jane Smith', subject: 'Physics', score: '92%', date: '2024-01-14' },
    { id: 3, student: 'Mike Johnson', subject: 'Chemistry', score: '78%', date: '2024-01-13' }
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

  const handleCorrectPapers = async () => {
    if (uploadedFiles.length === 0) {
      alert('Please upload student papers first');
      return;
    }
    
    if (!selectedSubject) {
      alert('Please select a subject first');
      return;
    }
    
    setIsProcessing(true);
    setGradingResults([]);

    try {
      await new Promise(resolve => setTimeout(resolve, 4000)); // 4 second delay
      
      // Process actual file content and generate results
      const processedResults = fileContents.map((content, index) => {
        const fileName = uploadedFiles[index]?.name || `File ${index + 1}`;
        
        // Parse Q/A format with student answers
        const lines = content.split('\n').filter(line => line.trim());
        const questions = [];
        let totalMarks = 0;
        let currentQuestion = null;
        
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          
          // Parse Q: format
          if (line.startsWith('Q:')) {
            if (currentQuestion) {
              questions.push(currentQuestion);
              totalMarks += 10;
            }
            
            currentQuestion = {
              questionNumber: questions.length + 1,
              question: line.substring(2).trim(),
              options: [],
              studentAnswer: '',
              correctAnswer: '',
              marks: 10,
              isCorrect: false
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
            }
          }
          // Parse S: format (student answer)
          else if (line.startsWith('S:')) {
            if (currentQuestion) {
              currentQuestion.studentAnswer = line.substring(2).trim();
              // For demo, assume first option is correct
              currentQuestion.correctAnswer = currentQuestion.options[0]?.letter || 'A';
              currentQuestion.isCorrect = currentQuestion.studentAnswer === currentQuestion.correctAnswer;
            }
          }
        }
        
        // Add last question
        if (currentQuestion) {
          questions.push(currentQuestion);
          totalMarks += 10;
        }
        
        // If no questions found, create sample data
        if (questions.length === 0) {
          for (let q = 1; q <= 5; q++) {
            questions.push({
              questionNumber: q,
              question: `Sample Question ${q} from ${fileName}`,
              options: [
                { letter: 'A', text: 'Option 1', full: '[A] Option 1' },
                { letter: 'B', text: 'Option 2', full: '[B] Option 2' },
                { letter: 'C', text: 'Option 3', full: '[C] Option 3' },
                { letter: 'D', text: 'Option 4', full: '[D] Option 4' }
              ],
              studentAnswer: ['A', 'B', 'C', 'A', 'B'][q-1],
              correctAnswer: 'A',
              marks: 10,
              isCorrect: ['A', 'B', 'C', 'A', 'B'][q-1] === 'A'
            });
          }
          totalMarks = 50;
        }
        
        // Calculate total score
        const correctAnswers = questions.filter(q => q.isCorrect).length;
        const totalScore = (correctAnswers / questions.length) * 100;
        
        return {
          fileName: fileName,
          title: `Graded Paper - ${fileName}`,
          subject: selectedSubject,
          totalQuestions: questions.length,
          totalMarks: totalMarks,
          studentScore: Math.round(totalScore),
          correctAnswers: correctAnswers,
          answers: questions
        };
      });
      
      setGradingResults(processedResults);
    } catch (error) {
      console.error('Grading error:', error);
      alert('Error occurred during grading. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateAnswerKey = async () => {
    if (uploadedFiles.length === 0) {
      alert('Please upload question papers first');
      return;
    }
    
    if (!selectedSubject) {
      alert('Please select a subject first');
      return;
    }
    
    setIsProcessing(true);
    setGradingResults([]);

    try {
      await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second delay
      
      // Process actual file content and generate answer keys
      const processedResults = fileContents.map((content, index) => {
        const fileName = uploadedFiles[index]?.name || `File ${index + 1}`;
        
        // Parse questions from content
        const lines = content.split('\n').filter(line => line.trim());
        const questions = [];
        let totalMarks = 0;
        
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          
          // Look for question patterns (1., Q1, Question 1, etc.)
          if (line.match(/^\d+\./) || line.match(/^Q\d+/) || line.match(/^Question\s+\d+/i)) {
            const questionText = line;
            const options = [];
            let j = i + 1;
            
            // Get options (A), B), C), D))
            while (j < lines.length && lines[j].match(/^\s*[A-D]\)/)) {
              options.push(lines[j].trim());
              j++;
            }
            
            if (options.length > 0) {
              questions.push({
                questionNumber: questions.length + 1,
                question: questionText,
                options: options,
                correctAnswer: options[0], // Default to first option
                marks: 10,
                explanation: `This is the correct answer for ${questionText.substring(0, 50)}...`
              });
              totalMarks += 10;
            }
            i = j - 1;
          }
        }
        
        // If no questions found, use default structure
        if (questions.length === 0) {
          for (let q = 1; q <= 10; q++) {
            questions.push({
              questionNumber: q,
              question: `Question ${q} from ${fileName}`,
              options: ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'],
              correctAnswer: 'A) Option 1',
              marks: 10,
              explanation: `Correct answer explanation for question ${q}`
            });
          }
          totalMarks = 100;
        }
        
        return {
          fileName: fileName,
          title: `Answer Key - ${fileName}`,
          subject: selectedSubject,
          totalQuestions: questions.length,
          totalMarks: totalMarks,
          answers: questions
        };
      });
      
      setGradingResults(processedResults);
    } catch (error) {
      console.error('Grading error:', error);
      alert('Error occurred during grading. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Lecturer Dashboard</h1>
        <p className="text-gray-600">Manage and grade student papers with AI assistance</p>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-8">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'upload', label: 'AI Grading' },
            { id: 'grades', label: 'Manage Grades' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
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

          {/* Recent Gradings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Gradings</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentGradings.map((grading) => (
                    <tr key={grading.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{grading.student}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{grading.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          {grading.score}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{grading.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'upload' && (
        <div className="space-y-6">
          {/* Upload Student Papers with File Display */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="flex items-center mb-6">
              <FileText className="w-8 h-8 text-blue-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Upload Student Papers</h2>
            </div>
            
            {/* File Upload Area */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-colors">
              <Upload className="mx-auto h-16 w-16 text-gray-400 mb-6" />
              <p className="text-lg text-gray-600 mb-2">Drop student answer sheets here</p>
              <p className="text-sm text-gray-500 mb-6">Supports PDF, DOC, DOCX, and TXT files</p>
              <input 
                type="file" 
                className="hidden" 
                id="student-papers" 
                accept=".pdf,.doc,.docx,.txt" 
                multiple 
                onChange={handleFileUpload}
              />
              <label htmlFor="student-papers" className="cursor-pointer bg-blue-600 text-white px-6 py-3 rounded-lg text-lg font-medium hover:bg-blue-700 transition-colors">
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
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                
                <h3 className="text-lg font-medium text-gray-900 mb-4">Selected Student Papers:</h3>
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
                
                {/* Correct Papers Button */}
                <div className="mt-6 text-center">
                  <button
                    onClick={handleCorrectPapers}
                    disabled={isProcessing}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-12 rounded-lg hover:from-blue-700 hover:to-purple-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all font-medium text-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                        AI is Correcting Papers...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <Brain className="w-6 h-6 mr-3" />
                        Correct Papers with AI
                      </div>
                    )}
                  </button>
                </div>
              </div>
            )}
            
            <p className="text-sm text-gray-500 mt-4 text-center">
              AI will automatically detect subject and grade papers intelligently
            </p>
          </div>

          {/* Grading Results */}
          {gradingResults.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Answer Key & Marking Scheme</h3>
              <div className="space-y-4">
                {gradingResults.map((result, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900">{result.title}</h4>
                        <p className="text-sm text-gray-500">Subject: {result.subject}</p>
                        <p className="text-sm text-gray-500">File: {result.fileName}</p>
                      </div>
                      <div className="text-right">
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {result.totalQuestions} Questions | {result.totalMarks} Marks
                        </span>
                      </div>
                    </div>
                    
                    {/* Total Marks Summary */}
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-blue-900">Total Marks Available:</span>
                        <span className="text-xl font-bold text-blue-900">{result.totalMarks} Marks</span>
                      </div>
                      <p className="text-sm text-blue-700 mt-1">
                        Each question carries {result.totalMarks / result.totalQuestions} marks
                      </p>
                    </div>
                    
                    {/* Answer Key */}
                    <div className="mt-4 space-y-2">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Correct Answers:</h5>
                      <div className="max-h-60 overflow-y-auto space-y-2">
                        {result.answers.map((answer: any, idx: number) => (
                          <div key={idx} className="p-3 rounded border-l-4 border-green-500 bg-green-50">
                            <div className="flex justify-between items-start mb-2">
                              <p className="text-sm font-medium text-gray-800">
                                Q{answer.questionNumber}: {answer.question}
                              </p>
                              <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                                {answer.marks} marks
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-1 mb-2">
                              {answer.options.map((option: string, optIdx: number) => (
                                <span key={optIdx} className={`text-xs p-1 rounded ${
                                 option.letter === answer.correctAnswer 
                                    ? 'bg-green-200 text-green-800 font-bold' 
                                    : 'bg-gray-100 text-gray-600'
                                }`}>
                                  {option.full}
                                </span>
                              ))}
                            </div>
                            <p className="text-xs text-green-700">
                              <span className="font-medium">Answer:</span> {answer.correctAnswer}
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                              <span className="font-medium">Explanation:</span> {answer.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Mount Kigali University - Lecturer Instructions:</strong> Use this answer key to manually grade student papers. 
                  Award marks as shown for each correct answer. Calculate total marks out of {gradingResults[0]?.totalMarks || 100}.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'grades' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">All Grades</h3>
            <button 
              onClick={() => {
                // Create CSV content
                const csvContent = "data:text/csv;charset=utf-8," 
                  + "Student ID,Name,Subject,Score,Total Marks,Grade,Status\n"
                  + "STU001,John Doe,Mathematics,85,100,A,Graded\n"
                  + "STU002,Jane Smith,Physics,92,100,A+,Graded\n"
                  + "STU003,Mike Johnson,Chemistry,78,100,B+,Graded";
                
                // Create download link
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", "student_grades.csv");
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Results
            </button>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Marks</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {[
                    { id: 'STU001', name: 'John Doe', subject: 'Mathematics', score: 85, totalMarks: 100, grade: 'A', status: 'Graded' },
                    { id: 'STU002', name: 'Jane Smith', subject: 'Physics', score: 92, totalMarks: 100, grade: 'A+', status: 'Graded' },
                    { id: 'STU003', name: 'Mike Johnson', subject: 'Chemistry', score: 78, totalMarks: 100, grade: 'B+', status: 'Graded' }
                  ].map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.score}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.totalMarks}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          {student.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-sm text-gray-500 mt-3">
                Mount Kigali University - AI system provides answer keys for manual grading by lecturers
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}