import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Camera, CheckCircle, XCircle, Clock, MapPin, Loader } from 'lucide-react';
import { attendanceAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Attendance = () => {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [location, setLocation] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [stats, setStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    hours: 0
  });

  const webcamRef = useRef(null);

  useEffect(() => {
    fetchTodayAttendance();
    fetchStats();
    getLocation();
  }, []);

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            type: 'Point',
            coordinates: [position.coords.longitude, position.coords.latitude]
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Unable to get location. Please enable location services.');
        }
      );
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const response = await attendanceAPI.getMyAttendance({
        startDate: today,
        endDate: today
      });
      
      if (response.data.data.length > 0) {
        const attendance = response.data.data[0];
        setTodayAttendance(attendance);
        setIsCheckedIn(!!attendance.checkIn && !attendance.checkOut);
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const startDate = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd');
      const endDate = format(new Date(), 'yyyy-MM-dd');
      
      const response = await attendanceAPI.getSummary({
        startDate,
        endDate
      });
      
      if (response.data.data) {
        setStats({
          present: response.data.data.presentDays || 0,
          absent: response.data.data.absentDays || 0,
          late: response.data.data.lateDays || 0,
          hours: response.data.data.totalWorkingHours || 0
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const captureAndProcess = async (action) => {
    if (!webcamRef.current) {
      toast.error('Camera not ready');
      return;
    }

    setIsProcessing(true);

    try {
      // Capture image
      const imageSrc = webcamRef.current.getScreenshot();
      
      if (!imageSrc) {
        throw new Error('Failed to capture image');
      }

      // Prepare data
      const data = {
        image: imageSrc,
        location: location,
        deviceInfo: navigator.userAgent
      };

      // Call API
      let response;
      if (action === 'checkin') {
        response = await attendanceAPI.checkIn(data);
        setIsCheckedIn(true);
      } else {
        response = await attendanceAPI.checkOut(data);
        setIsCheckedIn(false);
      }

      toast.success(response.data.message);
      setShowCamera(false);
      fetchTodayAttendance();
      fetchStats();
    } catch (error) {
      const message = error.response?.data?.message || `${action === 'checkin' ? 'Check-in' : 'Check-out'} failed`;
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckIn = () => {
    if (!location) {
      toast.error('Please enable location services');
      return;
    }
    setShowCamera(true);
  };

  const handleCheckOut = () => {
    if (!location) {
      toast.error('Please enable location services');
      return;
    }
    setShowCamera(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Attendance</h1>
          <p className="text-gray-600">Mark your attendance using face recognition</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Present Days</p>
                <p className="text-3xl font-bold text-green-600">{stats.present}</p>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-red-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Absent Days</p>
                <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
              </div>
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="w-7 h-7 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-yellow-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Late Days</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.late}</p>
              </div>
              <div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="w-7 h-7 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Hours</p>
                <p className="text-3xl font-bold text-blue-600">{stats.hours.toFixed(1)}</p>
              </div>
              <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-7 h-7 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Today's Attendance Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Today's Attendance</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Check In</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {todayAttendance?.checkIn?.time 
                      ? format(new Date(todayAttendance.checkIn.time), 'hh:mm a')
                      : '--:--'}
                  </p>
                </div>
              </div>
              {todayAttendance?.isLate && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Late Check-in
                </span>
              )}
            </div>

            <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-6 border border-red-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
                  <XCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Check Out</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {todayAttendance?.checkOut?.time 
                      ? format(new Date(todayAttendance.checkOut.time), 'hh:mm a')
                      : '--:--'}
                  </p>
                </div>
              </div>
              {todayAttendance?.workingHours && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {todayAttendance.workingHours.toFixed(2)} hours worked
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            {!isCheckedIn && !todayAttendance?.checkIn ? (
              <button
                onClick={handleCheckIn}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                <Camera className="w-5 h-5 mr-2" />
                Check In
              </button>
            ) : isCheckedIn && !todayAttendance?.checkOut ? (
              <button
                onClick={handleCheckOut}
                className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-red-600 hover:to-rose-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                <Camera className="w-5 h-5 mr-2" />
                Check Out
              </button>
            ) : (
              <div className="flex-1 bg-gray-100 text-gray-600 py-4 px-6 rounded-2xl font-semibold text-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Attendance Marked for Today
              </div>
            )}
          </div>

          {location && (
            <div className="mt-4 flex items-center text-sm text-gray-600">
              <MapPin className="w-4 h-4 mr-2 text-blue-500" />
              Location detected: {location.coordinates[1].toFixed(6)}, {location.coordinates[0].toFixed(6)}
            </div>
          )}
        </div>

        {/* Camera Modal */}
        {showCamera && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                Face Recognition {isCheckedIn ? 'Check Out' : 'Check In'}
              </h3>
              
              <div className="relative mb-6 rounded-2xl overflow-hidden bg-gray-900">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  className="w-full"
                  videoConstraints={{
                    facingMode: 'user',
                    width: 1280,
                    height: 720,
                  }}
                />
                <div className="absolute inset-0 border-4 border-blue-500 rounded-2xl pointer-events-none"></div>
              </div>

              <p className="text-sm text-gray-600 text-center mb-6">
                Position your face within the frame and click capture
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowCamera(false)}
                  disabled={isProcessing}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all duration-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => captureAndProcess(isCheckedIn ? 'checkout' : 'checkin')}
                  disabled={isProcessing}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5 mr-2" />
                      Capture & {isCheckedIn ? 'Check Out' : 'Check In'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;