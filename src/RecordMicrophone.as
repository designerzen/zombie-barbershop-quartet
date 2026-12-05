package 
{
	import controller.ProcessMicroPhone;
	import flash.display.Sprite;
	import flash.events.Event;
	
	public class RecordMicrophone extends Sprite
	{
		
		private var freq:Number = 44000;
		private var duration:Number = 100000000;
	
		private var mike:ProcessMicroPhone;
		
		public function RecordMicrophone():void 
		{
			addEventListener(Event.ADDED_TO_STAGE, init);
		}
		
		private function init(e:Event = null):void 
		{
			removeEventListener(Event.ADDED_TO_STAGE, init);
			// load in some MP3 samples...

			mike = new ProcessMicroPhone();
			mike.addEventListener( ProcessMicroPhone.ON_RECORDING_DATA, onMicrophoneRecording );
			mike.startRecording();
			
			// start the noise!
			/* audioEngine.start();
			
			
			 watch for user events
			mouseHandler = new MouseHandler( stage );
			mouseHandler.addEventListener( MouseEvent.DOUBLE_CLICK, onMouseDoubleClicked );
			mouseHandler.addEventListener( MouseEvent.MOUSE_MOVE, onMouseMove );	// check to see if the mouse is being moved and if so change the frequency!
			mouseHandler.addEventListener( MouseEvent.MOUSE_DOWN, onMouseDown );
			mouseHandler.addEventListener( MouseEvent.MOUSE_UP, onMouseUp );
			
			KeyHandler.createInstance( stage );
			KeyHandler.getInstance().addShortcut(changeIntonation , KeyConstants.getKeyCode("z"), 0.1 );
			KeyHandler.getInstance().addShortcut(changeIntonation , KeyConstants.getKeyCode("x"), -0.1 );
			KeyHandler.getInstance().addShortcut(changeWaveform , KeyConstants.getKeyCode("n"), waveFormType+1 );
			KeyHandler.getInstance().addShortcut(changeWaveform , KeyConstants.getKeyCode("m"), waveFormType-1 );
			*/
		}
		
		// Update the visualiser ...
		private function onMicrophoneRecording( event:Event ):void
		{
			trace(">>> RECORING MIKE "+mike.frequency );
			//waveForm.draw ( mike.processedSampleData );	// update the waveforms...
			//trackerTree.update();
		}
	}

}
