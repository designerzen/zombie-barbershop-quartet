package controller
{
	import flash.events.ActivityEvent;
	import flash.events.Event;
	import flash.events.EventDispatcher;
	import flash.events.SampleDataEvent;
	import flash.events.StatusEvent;
	import flash.media.Microphone;
	import flash.utils.getTimer;
	
	public class MicroPhone extends EventDispatcher
	{
		// EVENTS TO LISTEN TO :
		public static const ON_RECORDING_INITIALISING:String 	= "onAudioRecordingInitialising";	
		public static const ON_RECORDING_STARTING:String 		= "onAudioRecordingStarting";
		public static const ON_RECORDING_ACTIVITY:String 		= "onAudioRecordingChange";
		public static const ON_RECORDING_ENDING:String 			= "onAudioRecordingCompleting";
		public static const ON_RECORDING_READY:String 			= "onAudioRecordingAvailable";
		public static const ON_RECORDING_FAILED:String 			= "onAudioRecordingFailed";
		public static const ON_RECORDING_DATA:String 			= "onAudioRecordingDataReceived";
		
		// SETTINGS :
		private static const DEAFULT_MICROPHONE_RATE:Number 	= 11;
		public static const DEFAULT_MICROPHONE_GAIN:int 		= 100;					// 100 is good
		public static const DEFAULT_SILENCE_THRESHOLD:int 		= 10;					// 1->100
		public static const DEFAULT_SILENCE_TIMEOUT:int 		= 2000;					// 1->100
	

		// INTERNALS :
	
		// ACTIVITY
		private var _status:String = "";
		protected var isCurrentlyRecording:Boolean 				= false;
		protected var autoStop:Boolean 							= false;
		
		// Microphone Settings
		protected var microphone:Microphone;
		private var microphoneGain:Number;
		private var microphoneSilenceThreshold:Number;
		private var microphoneSilenceTimeout:Number;
		private var backgroundNoise:Number;
		private var initialisationTime:Number;
		private var trackActivity:Boolean;
		
		// GETTERS
		public function get isRecording():Boolean 		{ return isCurrentlyRecording; };
		public function get activityLevel():Number		{ return (microphone) ? microphone.activityLevel / 100 : 0; };
		public function get threshold():Number			{ return microphoneSilenceThreshold; };
		public function get timeout():Number			{ return microphoneSilenceTimeout; };
		public function get noise():Number				{ return backgroundNoise; };
		
		public function get status():String 			{ return _status; };

		public function get timeElapsed():Number 		{ return getTimer() - initialisationTime; };

		//////////////////////////////////////////////////////////////////////////
		// CONSTRUCT THIS DEVICE
		//////////////////////////////////////////////////////////////////////////
		public function MicroPhone( silenceLevel:Number=DEFAULT_SILENCE_THRESHOLD, gain:Number=DEFAULT_MICROPHONE_GAIN, silenceTimeOut:Number=DEFAULT_SILENCE_TIMEOUT, recordImmediately:Boolean=false, stopOnSilence:Boolean=false, monitorActivity:Boolean=false ) 
		{
			_status = 'Initialising';

			microphoneGain = gain;
			microphoneSilenceThreshold = silenceLevel;
			microphoneSilenceTimeout = silenceTimeOut;
			autoStop = stopOnSilence;
			trackActivity = monitorActivity;
			
			super();
			
			if (recordImmediately) 	startRecording( );
		};
		
		//////////////////////////////////////////////////////////////////////////
		// START Recording on this device
		//////////////////////////////////////////////////////////////////////////
		public function startRecording( ):void
		{
			// first check to see if it is the same id as we are already loading
			if (isCurrentlyRecording) return;													// we are already recording / loading this file!
			
			trace("RECORDING INITIALISED : ");
			
			setMicrophone();
			microphone.addEventListener( SampleDataEvent.SAMPLE_DATA, onMicrophoneData );
			if (trackActivity)
			{
				microphone.addEventListener( ActivityEvent.ACTIVITY, onMicrophoneActivity );
				microphone.addEventListener( StatusEvent.STATUS, onMicrophoneStatus );
			}
			
			// send out initialisation request
			initialisationTime = getTimer();
			dispatchEvent( new Event (ON_RECORDING_INITIALISING) );
		};
		
		//////////////////////////////////////////////////////////////////////////
		// STOP Recording on this device
		//////////////////////////////////////////////////////////////////////////
		public function stopRecording():void
		{
			if (!isCurrentlyRecording) return;		// nothing to stop here
			// close device 
			trace("RECORDING FINISHED : ");
			
			if (trackActivity)
			{
				microphone.removeEventListener( ActivityEvent.ACTIVITY, onMicrophoneActivity );
				microphone.removeEventListener( StatusEvent.STATUS, onMicrophoneStatus );
			}
			
			//microphone.removeEventListener( SampleDataEvent.SAMPLE_DATA, onMicrophoneData );
			microphone = null;
		};
		
	
		//////////////////////////////////////////////////////////////////////////
		// Microphone fetch and set
		//////////////////////////////////////////////////////////////////////////
		private function setMicrophone( ):void
		{
			if (microphone) return;
			else microphone = Microphone.getMicrophone();															// fetch preffered mike
            
			if (microphone != null) 
            {
				// introspect
            	//microphone.soundTransform = new SoundTransform(0);	            					    		// set transform to silence AKA Mute this
            	backgroundNoise = this.activityLevel;																// Fetch background noise

            	microphone.setLoopBack( false );            														// mute in flash... (loopback == true, feed audio back through speakers)
            	microphone.rate = DEAFULT_MICROPHONE_RATE;																				// set sampling rate
                //microphone.setUseEchoSuppression(true);																// prevent background noise
                //microphone.setSilenceLevel( microphoneSilenceThreshold, microphoneSilenceTimeout );          		// set suppression threshold
				microphone.gain = microphoneGain;																	// set gain (amplitude) of mike
				
				trace("Background Noise Level Is : "+ backgroundNoise );
				
				//microphone.noiseSuppressionLevel = 30;															// FP10.1
            }else{
            	onAudioRecordingFailed( "No Microphone detected!" );										// No microphone
            }
		};
		

		
		//////////////////////////////////////////////////////////////////////////
		// Free up some memory (always call this when completed)
		//////////////////////////////////////////////////////////////////////////
		public function dispose():void
		{
			_status = "EMPTY";
			microphone = null;
		};
	
		//////////////////////////////////////////////////////////////////////////
		// EVENT : Microphone status update
		//////////////////////////////////////////////////////////////////////////
		protected function onMicrophoneStatus( event:StatusEvent ):void
		{
			trace("onMicrophoneStatus: " + event.code );

		};
		
		
		//////////////////////////////////////////////////////////////////////////
		// EVENT : Microphone has received some yummy DATA
		//////////////////////////////////////////////////////////////////////////
		protected function onMicrophoneActivity( event:ActivityEvent ):void
		{
			trace("microphone.activityLevel "+microphone.activityLevel+' isStarting ' + event.activating);
			
			// HERE IS SOME LOGIC
			
			//if (event.activating) onStartingRecording();								// start recording if not already!
			//else if (autoStop) onStoppingRecording();
			
			dispatchEvent( new Event( MicroPhone.ON_RECORDING_ACTIVITY ));			// now dispatch an END event!
		};
		
	
		//////////////////////////////////////////////////////////////////////////
		// EVENT : Recording Started!
		//////////////////////////////////////////////////////////////////////////
		protected function onStartingRecording():void
		{
			if (isCurrentlyRecording) return;										// we are already recording!
			else isCurrentlyRecording = true;
			_status = "BEGIN RECORDING";
			dispatchEvent( new Event( MicroPhone.ON_RECORDING_STARTING ) );			// now dispatch an BEGIN event!
		}
		
		//////////////////////////////////////////////////////////////////////////
		// EVENT : Recording Stopping!
		//////////////////////////////////////////////////////////////////////////
		protected function onStoppingRecording():void
		{
			if (!isCurrentlyRecording) return;									// we are not recording
			
			_status = "STOPPING RECORDING";
			
			stopRecording();
			isCurrentlyRecording = false;
			
			dispatchEvent( new Event( MicroPhone.ON_RECORDING_ENDING));			// now dispatch an END event!
		};
		
		//////////////////////////////////////////////////////////////////////////
		// EVENT : 
		// Great! We have received some data from the microphone!
		//////////////////////////////////////////////////////////////////////////
		private const eventRecordingData:Event = new Event( MicroPhone.ON_RECORDING_DATA );
		protected function onMicrophoneData( event:SampleDataEvent ):void
		{
			//trace("Data from mike receieved :) ");
			event.stopImmediatePropagation();
			dispatchEvent( eventRecordingData );
		}
		
		//////////////////////////////////////////////////////////////////////////
		// EVENT : Recording completed and data now available on server at url
		//////////////////////////////////////////////////////////////////////////
		protected function onAudioRecordingComplete():void
		{
			//trace("microphone COMPLETED RECORDING, mp3 now available @ "+this.filename );
			dispatchEvent( new Event( MicroPhone.ON_RECORDING_READY ) );			// now dispatch an END event!
			trace( this );
		};
		
		//////////////////////////////////////////////////////////////////////////
		// EVENT : Recording onto server was not successful
		//////////////////////////////////////////////////////////////////////////
		protected function onAudioRecordingFailed( errorMessage:String ):void
		{
			// 400, 404 or 500
			trace( this );
			dispatchEvent( new Event( MicroPhone.ON_RECORDING_FAILED ) );			// now dispatch an END event!
		};
		
		
		public override function toString():String
		{
			var output:String = '';
			output += "\n RECORDING NOW? 		:" + isCurrentlyRecording;
			//output += "\n DEFFED RECORDING?		: "+ !recordImmediately);
			output += "\n STATUS 				:"+ _status;
			output += "\n GAIN					:"+ microphoneGain ;
			output += "\n SILENCE THRESHOLD 	:"+ microphoneSilenceThreshold ;
			output += "\n SILENCE TIMEOUT		:"+ microphoneSilenceTimeout ;
			output += "\n AUTO STOP ON SILENCE	:"+ autoStop;
			return output;
		}
		
	}

}

